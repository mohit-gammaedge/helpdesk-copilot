// // console.log('worker started');


// import { OpenAiCompatibleClient, loadLlmConfig } from '@helpdesk/ai';
// import { TRIAGE_QUEUE, TriageJobSchema, redisConnectionFromUrl, type TriageJob } from '@helpdesk/shared';
// import { Worker } from 'bullmq';
// import { env } from './config/env.js';
// import { markTriageFailed, processTriage, type TriageDeps } from './jobs/triage.js';
// import { prisma } from './lib/prisma.js';
// import { redis } from './lib/redis.js';

// const llmConfig = loadLlmConfig();
// const deps: TriageDeps = {
//   db: prisma,
//   redis,
//   llm: new OpenAiCompatibleClient(llmConfig),
//   model: env.LLM_TRIAGE_MODEL ?? llmConfig.chatModel,
// };

// const worker = new Worker<TriageJob>(
//   TRIAGE_QUEUE,
//   async (job) => {
//     const { ticketId } = TriageJobSchema.parse(job.data);
//     const result = await processTriage(ticketId, deps);
//     console.log(`[triage] done ${ticketId}${result?.cacheHit ? ' (cache hit)' : ''}`);
//   },
//   { connection: redisConnectionFromUrl(env.REDIS_URL), concurrency: env.WORKER_CONCURRENCY },
// );

// worker.on('failed', async (job, err) => {
//   if (!job) return;
//   const max = job.opts.attempts ?? 1;
//   console.warn(`[triage] attempt ${job.attemptsMade}/${max} failed for ${job.data.ticketId}: ${err.message}`);

//   if (job.attemptsMade >= max) {
//     try {
//       await markTriageFailed(job.data.ticketId, deps);
//       console.error(`[triage] ${job.data.ticketId} marked triage_failed`);
//     } catch (e) {
//       console.error('[triage] could not mark triage_failed:', (e as Error).message);
//     }
//   }
// });

// worker.on('error', (e) => console.error('[worker]', e.message));

// console.log(`Worker started (queue: ${TRIAGE_QUEUE}, model: ${deps.model}, concurrency: ${env.WORKER_CONCURRENCY})`);

// // Ctrl+C par chalti job ko khatam hone do, phir connections band karo
// for (const sig of ['SIGINT', 'SIGTERM'] as const) {
//   process.on(sig, async () => {
//     await worker.close();
//     await redis.quit();
//     await prisma.$disconnect();
//     process.exit(0);
//   });
// }

import { OpenAiCompatibleClient, loadLlmConfig } from '@helpdesk/ai';
import {
  EMBED_QUEUE, EmbedJobSchema, TRIAGE_QUEUE, TriageJobSchema, redisConnectionFromUrl,
  type EmbedJob, type TriageJob,
} from '@helpdesk/shared';
import { Worker } from 'bullmq';
import { env } from './config/env.js';
import { markEmbedFailed, processEmbed, type EmbedDeps } from './jobs/embed.js';
import { markTriageFailed, processTriage, type TriageDeps } from './jobs/triage.js';
import { prisma } from './lib/prisma.js';
import { redis } from './lib/redis.js';

const llmConfig = loadLlmConfig();
const llm = new OpenAiCompatibleClient(llmConfig);
const connection = redisConnectionFromUrl(env.REDIS_URL);

const triageDeps: TriageDeps = { db: prisma, redis, llm, model: env.LLM_TRIAGE_MODEL ?? llmConfig.chatModel };
const embedDeps: EmbedDeps = { db: prisma, llm, model: llmConfig.embedModel };

// ---------- triage-ticket ----------
const triageWorker = new Worker<TriageJob>(
  TRIAGE_QUEUE,
  async (job) => {
    const { ticketId } = TriageJobSchema.parse(job.data);
    const result = await processTriage(ticketId, triageDeps);
    console.log(`[triage] done ${ticketId}${result?.cacheHit ? ' (cache hit)' : ''}`);
  },
  { connection, concurrency: env.WORKER_CONCURRENCY },
);

triageWorker.on('failed', async (job, err) => {
  if (!job) return;
  const max = job.opts.attempts ?? 1;
  console.warn(`[triage] attempt ${job.attemptsMade}/${max} failed for ${job.data.ticketId}: ${err.message}`);
  if (job.attemptsMade >= max) {
    try {
      await markTriageFailed(job.data.ticketId, triageDeps);
      console.error(`[triage] ${job.data.ticketId} marked triage_failed`);
    } catch (e) {
      console.error('[triage] could not mark triage_failed:', (e as Error).message);
    }
  }
});

// ---------- embed-article ----------
const embedWorker = new Worker<EmbedJob>(
  EMBED_QUEUE,
  async (job) => {
    const { articleId } = EmbedJobSchema.parse(job.data);
    const result = await processEmbed(articleId, embedDeps);
    console.log(`[embed] done ${articleId}${result ? ` (${result.chunks} chunks)` : ''}`);
  },
  { connection, concurrency: env.WORKER_CONCURRENCY },
);

embedWorker.on('failed', async (job, err) => {
  if (!job) return;
  const max = job.opts.attempts ?? 1;
  console.warn(`[embed] attempt ${job.attemptsMade}/${max} failed for ${job.data.articleId}: ${err.message}`);
  if (job.attemptsMade >= max) {
    try {
      await markEmbedFailed(job.data.articleId, prisma);
      console.error(`[embed] ${job.data.articleId} marked failed`);
    } catch (e) {
      console.error('[embed] could not mark failed:', (e as Error).message);
    }
  }
});

for (const w of [triageWorker, embedWorker]) w.on('error', (e) => console.error('[worker]', e.message));

console.log(
  `Worker started (queues: ${TRIAGE_QUEUE}, ${EMBED_QUEUE}; chat model: ${triageDeps.model}; embed model: ${embedDeps.model}; concurrency: ${env.WORKER_CONCURRENCY})`,
);

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await Promise.all([triageWorker.close(), embedWorker.close()]);
    await redis.quit();
    await prisma.$disconnect();
    process.exit(0);
  });
}