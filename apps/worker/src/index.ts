// console.log('worker started');


import { OpenAiCompatibleClient, loadLlmConfig } from '@helpdesk/ai';
import { TRIAGE_QUEUE, TriageJobSchema, redisConnectionFromUrl, type TriageJob } from '@helpdesk/shared';
import { Worker } from 'bullmq';
import { env } from './config/env.js';
import { markTriageFailed, processTriage, type TriageDeps } from './jobs/triage.js';
import { prisma } from './lib/prisma.js';
import { redis } from './lib/redis.js';

const llmConfig = loadLlmConfig();
const deps: TriageDeps = {
  db: prisma,
  redis,
  llm: new OpenAiCompatibleClient(llmConfig),
  model: env.LLM_TRIAGE_MODEL ?? llmConfig.chatModel,
};

const worker = new Worker<TriageJob>(
  TRIAGE_QUEUE,
  async (job) => {
    const { ticketId } = TriageJobSchema.parse(job.data);
    const result = await processTriage(ticketId, deps);
    console.log(`[triage] done ${ticketId}${result?.cacheHit ? ' (cache hit)' : ''}`);
  },
  { connection: redisConnectionFromUrl(env.REDIS_URL), concurrency: env.WORKER_CONCURRENCY },
);

worker.on('failed', async (job, err) => {
  if (!job) return;
  const max = job.opts.attempts ?? 1;
  console.warn(`[triage] attempt ${job.attemptsMade}/${max} failed for ${job.data.ticketId}: ${err.message}`);

  if (job.attemptsMade >= max) {
    try {
      await markTriageFailed(job.data.ticketId, deps);
      console.error(`[triage] ${job.data.ticketId} marked triage_failed`);
    } catch (e) {
      console.error('[triage] could not mark triage_failed:', (e as Error).message);
    }
  }
});

worker.on('error', (e) => console.error('[worker]', e.message));

console.log(`Worker started (queue: ${TRIAGE_QUEUE}, model: ${deps.model}, concurrency: ${env.WORKER_CONCURRENCY})`);

// Ctrl+C par chalti job ko khatam hone do, phir connections band karo
for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await worker.close();
    await redis.quit();
    await prisma.$disconnect();
    process.exit(0);
  });
}