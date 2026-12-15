import { TRIAGE_PROMPT_VERSION, buildTriagePrompt, triageCacheKey, type LlmClient } from '@helpdesk/ai';
import { TriageSchema, cacheKeys, type Triage } from '@helpdesk/shared';
import type { Redis } from 'ioredis';
import type { PrismaClient } from '../generated/prisma/client.js';

const CACHE_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 din
const TRIAGE_MAX_TOKENS = 200; // JSON chhota hai: kam tokens = CPU par tez

export type TriageDeps = {
  db: Pick<PrismaClient, 'ticket' | 'aiRun'>;
  redis: Pick<Redis, 'get' | 'set' | 'del'>;
  llm: LlmClient;
  model: string;
};

async function readCache(redis: TriageDeps['redis'], key: string): Promise<Triage | null> {
  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    const parsed = TriageSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null; // kharab/purani entry = miss
  } catch {
    return null; // Redis down = cache miss, job fail nahi hoga
  }
}

async function logRun(
  db: TriageDeps['db'],
  data: {
    ticketId: string;
    model: string;
    status: 'success' | 'failed';
    cacheHit: boolean;
    inputTokens?: number;
    outputTokens?: number;
    latencyMs: number;
    error?: string;
  },
) {
  try {
    await db.aiRun.create({
      data: {
        ...data,
        kind: 'triage',
        promptVersion: TRIAGE_PROMPT_VERSION,
        error: data.error?.slice(0, 300), // sirf error message, prompt ya customer ka text nahi
      },
    });
  } catch (e) {
    console.warn('[triage] ai_runs log failed:', (e as Error).message); // logging ki wajah se job fail nahi hona chahiye
  }
}

export async function processTriage(ticketId: string, deps: TriageDeps) {
  const { db, redis, llm, model } = deps;

  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    select: { id: true, subject: true, body: true, triageStatus: true },
  });
  if (!ticket) {
    console.warn(`[triage] ticket ${ticketId} not found, skipping`);
    return;
  }
  if (ticket.triageStatus === 'done') return; // job dobara chale toh bhi koi nuksaan nahi (idempotent)

  const started = Date.now();
  const key = triageCacheKey(ticket.subject, ticket.body);

  let triage = await readCache(redis, key);
  const cacheHit = triage !== null;
  let inputTokens = 0;
  let outputTokens = 0;

  if (!triage) {
    const { system, user } = buildTriagePrompt(ticket);
    try {
      const res = await llm.complete({ system, user, schema: TriageSchema, maxTokens: TRIAGE_MAX_TOKENS, model });
      triage = res.data;
      inputTokens = res.usage.inputTokens;
      outputTokens = res.usage.outputTokens;
    } catch (err) {
      await logRun(db, {
        ticketId, model, status: 'failed', cacheHit: false,
        latencyMs: Date.now() - started,
        error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
      });
      throw err; // BullMQ backoff ke saath dobara try karega
    }
    try {
      await redis.set(key, JSON.stringify(triage), 'EX', CACHE_TTL_SECONDS);
    } catch {
      /* cache likhna optional hai */
    }
  }

  // AI ke fields alag (aiCategory/aiPriority) aur asli fields (category/priority) dono set:
  // agent override kare toh category != aiCategory ho jata hai aur UI se "AI-generated" label hat jata hai
  await db.ticket.update({
    where: { id: ticket.id },
    data: {
      aiSummary: triage.summary,
      aiSentiment: triage.sentiment,
      aiCategory: triage.category,
      aiPriority: triage.priority,
      category: triage.category,
      priority: triage.priority,
      triageStatus: 'done',
    },
  });

  // API ne is ticket ko 'pending' haal mein cache kiya ho sakta hai: delete karo
  try {
    await redis.del(cacheKeys.ticket(ticket.id));
  } catch {
    /* 60 sec TTL se expire ho jayega */
  }

  await logRun(db, { ticketId, model, status: 'success', cacheHit, inputTokens, outputTokens, latencyMs: Date.now() - started });
  return { cacheHit };
}

// 3 attempts ke baad bhi fail hua: ticket ko triage_failed mark karo (app crash nahi hota)
export async function markTriageFailed(ticketId: string, deps: Pick<TriageDeps, 'db' | 'redis'>) {
  await deps.db.ticket.update({ where: { id: ticketId }, data: { triageStatus: 'triage_failed' } });
  try {
    await deps.redis.del(cacheKeys.ticket(ticketId));
  } catch {
    /* ignore */
  }
}