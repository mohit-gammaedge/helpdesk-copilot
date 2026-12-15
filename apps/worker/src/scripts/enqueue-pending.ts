import { TRIAGE_JOB_OPTIONS, TRIAGE_QUEUE, redisConnectionFromUrl, type TriageJob } from '@helpdesk/shared';
import { Queue } from 'bullmq';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

const includeFailed = process.argv.includes('--failed');
const queue = new Queue<TriageJob>(TRIAGE_QUEUE, {
  connection: redisConnectionFromUrl(env.REDIS_URL),
  defaultJobOptions: TRIAGE_JOB_OPTIONS,
});

const tickets = await prisma.ticket.findMany({
  where: { triageStatus: { in: includeFailed ? ['pending', 'triage_failed'] : ['pending'] } },
  select: { id: true },
  orderBy: { createdAt: 'asc' },
});

for (const t of tickets) {
  const jobId = `triage-${t.id}`;
  // Purana (completed/failed) job Redis mein ho toh add() ignore ho jata hai: pehle hatao
  await (await queue.getJob(jobId))?.remove();
  await prisma.ticket.update({ where: { id: t.id }, data: { triageStatus: 'pending' } });
  await queue.add('triage-ticket', { ticketId: t.id }, { jobId });
}

console.log(`Enqueued ${tickets.length} ticket(s)${includeFailed ? ' (including failed)' : ''}`);
await queue.close();
await prisma.$disconnect();