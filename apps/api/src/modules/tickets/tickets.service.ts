import type {
  CreateMessageInput,
  CreateTicketInput,
  ListTicketsQuery,
  Role,
  UpdateTicketInput,
} from '@helpdesk/shared';
import { prisma } from '../../lib/prisma.js';
import { AppError, conflict, forbidden, notFound } from '../../lib/errors.js';
import { cacheDel, cacheGet, cacheSet, ticketKey } from '../../lib/cache.js';
// import { enqueueTriage } from '../../lib/queues.js';

import { enqueueTriage, requeueTriage } from '../../lib/queues.js';

const TICKET_CACHE_TTL = 60; // seconds

type Actor = { id: string; role: Role };

const isStaff = (role: Role) => role === 'agent' || role === 'admin';

// Customer sirf apna ticket dekh/chhed sakta hai
function assertCanAccess(actor: Actor, ticket: { customerId: string }) {
  if (!isStaff(actor.role) && ticket.customerId !== actor.id) {
    throw forbidden('You cannot access this ticket');
  }
}

// export async function createTicket(actor: Actor, input: CreateTicketInput) {
//   return prisma.ticket.create({
//     data: { customerId: actor.id, subject: input.subject, body: input.body },
//   });
// }

export async function createTicket(actor: Actor, input: CreateTicketInput) {
  const ticket = await prisma.ticket.create({
    data: { customerId: actor.id, subject: input.subject, body: input.body },
  });

  // Triage request ke andar nahi chalta: sirf job queue mein daalte hain
  try {
    await enqueueTriage(ticket.id);
  } catch (err) {
    // Redis down ho toh bhi customer ka ticket save rehna chahiye; triage_status 'pending' rahega
    console.error('[triage] enqueue failed for', ticket.id, (err as Error).message);
  }
  return ticket;
}

export async function listTickets(actor: Actor, q: ListTicketsQuery) {
  const where = {
    // Customer ke liye filter FORCE hota hai, query se override nahi ho sakta
    ...(isStaff(actor.role) ? {} : { customerId: actor.id }),
    ...(q.status && { status: q.status }),
    ...(q.priority && { priority: q.priority }),
    ...(q.category && { category: q.category }),
  };

  const rows = await prisma.ticket.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: q.limit + 1, // 1 extra: "aur data hai?" pata karne ke liye
    ...(q.cursor && { cursor: { id: q.cursor }, skip: 1 }), // skip:1 = cursor wali row khud nahi chahiye
    select: {
      id: true,
      subject: true,
      status: true,
      priority: true,
      category: true,
      aiCategory: true,
      triageStatus: true,
      createdAt: true,
      customer: { select: { id: true, name: true, email: true } }, // ek hi query mein join, N+1 nahi
    },
  });

  const hasMore = rows.length > q.limit;
  const items = hasMore ? rows.slice(0, q.limit) : rows;
  return { items, nextCursor: hasMore ? items[items.length - 1]!.id : null };
}

// export async function getTicket(actor: Actor, id: string) {
//   const ticket = await prisma.ticket.findUnique({
//     where: { id },
//     include: {
//       customer: { select: { id: true, email: true } },
//       messages: {
//         orderBy: { createdAt: 'asc' },
//         include: { author: { select: { id: true, email: true, role: true } } },
//       },
//     },
//   });
//   if (!ticket) throw notFound('Ticket not found');
//   assertCanAccess(actor, ticket);
//   return ticket;
// }

const loadTicket = (id: string) =>
  prisma.ticket.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, email: true } },
      messages: {
        orderBy: { createdAt: 'asc' },
        include: { author: { select: { id: true, name: true, email: true, role: true } } },
      },
    },
  });

type TicketDetail = NonNullable<Awaited<ReturnType<typeof loadTicket>>>;

export async function getTicket(actor: Actor, id: string) {
  const key = ticketKey(id);

  let ticket = await cacheGet<TicketDetail>(key);
  if (!ticket) {
    ticket = await loadTicket(id);
    if (!ticket) throw notFound('Ticket not found'); // 404 cache nahi karte
    await cacheSet(key, ticket, TICKET_CACHE_TTL);
  }

  assertCanAccess(actor, ticket); // cache hit par bhi chalta hai
  return ticket;
}

export async function addMessage(actor: Actor, ticketId: string, input: CreateMessageInput) {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    select: { id: true, customerId: true, status: true },
  });
  if (!ticket) throw notFound('Ticket not found');
  assertCanAccess(actor, ticket);
  if (ticket.status === 'closed') throw conflict('Ticket is closed');

  // source abhi hamesha 'human'. AI drafts Milestone 3 mein aayenge
//   return prisma.ticketMessage.create({
//     data: { ticketId, authorId: actor.id, body: input.body, source: 'human' },
//     include: { author: { select: { id: true, email: true, role: true } } },
//   });
  const message = await prisma.ticketMessage.create({
    data: { ticketId, authorId: actor.id, body: input.body, source: 'human' },
    include: { author: { select: { id: true, name: true, email: true, role: true } } },
  });
  await cacheDel(ticketKey(ticketId));
  return message;
}

export async function updateTicket(id: string, input: UpdateTicketInput) {
  const exists = await prisma.ticket.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound('Ticket not found');

  if (input.assigneeId) {
    const assignee = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!assignee || assignee.role === 'customer') {
      throw new AppError(400, 'Assignee must be an agent or admin', 'INVALID_ASSIGNEE');
    }
  }

  // undefined fields Prisma skip karta hai, null se value clear hoti hai
//   return prisma.ticket.update({ where: { id }, data: input });
  const updated = await prisma.ticket.update({ where: { id }, data: input });
  await cacheDel(ticketKey(id));
  return updated;
}

export async function ticketStats(actor: Actor) {
  const rows = await prisma.ticket.groupBy({
    by: ['status'],
    where: isStaff(actor.role) ? {} : { customerId: actor.id },
    _count: { _all: true },
  });
  const counts = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
  for (const r of rows) counts[r.status] = r._count._all;
  return { ...counts, total: counts.open + counts.in_progress + counts.resolved + counts.closed };
}

export async function retriageTicket(id: string) {
  const ticket = await prisma.ticket.findUnique({ where: { id }, select: { id: true, triageStatus: true } });
  if (!ticket) throw notFound('Ticket not found');
  if (ticket.triageStatus === 'done') throw conflict('Ticket is already triaged');

  await prisma.ticket.update({ where: { id }, data: { triageStatus: 'pending' } });
  await cacheDel(ticketKey(id)); // UI ko turant 'pending' dikhe

  try {
    await requeueTriage(id);
  } catch (e) {
    // Redis down: status 'pending' rahega, backfill script baad mein utha legi
    console.error('[triage] requeue failed for', id, (e as Error).message);
  }
  return { id, triageStatus: 'pending' as const };
}