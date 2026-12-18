// import { Queue } from 'bullmq';
// import { TRIAGE_JOB_OPTIONS, TRIAGE_QUEUE, redisConnectionFromUrl, type TriageJob } from '@helpdesk/shared';
// import { env } from '../config/env.js';

// export const triageQueue = new Queue<TriageJob>(TRIAGE_QUEUE, {
//   connection: redisConnectionFromUrl(env.REDIS_URL),
//   defaultJobOptions: TRIAGE_JOB_OPTIONS,
// });

// // Redis down hone par 'error' listener na ho toh process crash ho sakta hai
// triageQueue.on('error', (e) => console.warn('[queue] triage:', e.message));

// export async function enqueueTriage(ticketId: string) {
//   // jobId fixed: ek ticket ke liye duplicate job nahi banega (':' allowed nahi hota, isliye '-')
//   await triageQueue.add('triage-ticket', { ticketId }, { jobId: `triage-${ticketId}` });
// }

import { Queue } from 'bullmq';
import {
  EMBED_JOB_OPTIONS, EMBED_QUEUE, TRIAGE_JOB_OPTIONS, TRIAGE_QUEUE, redisConnectionFromUrl,
  type EmbedJob, type TriageJob,
} from '@helpdesk/shared';
import { env } from '../config/env.js';

const connection = redisConnectionFromUrl(env.REDIS_URL);

export const triageQueue = new Queue<TriageJob>(TRIAGE_QUEUE, { connection, defaultJobOptions: TRIAGE_JOB_OPTIONS });
export const embedQueue = new Queue<EmbedJob>(EMBED_QUEUE, { connection, defaultJobOptions: EMBED_JOB_OPTIONS });

// Redis down hone par 'error' listener na ho toh process crash ho sakta hai
triageQueue.on('error', (e) => console.warn('[queue] triage:', e.message));
embedQueue.on('error', (e) => console.warn('[queue] embed:', e.message));

export async function enqueueTriage(ticketId: string) {
  // jobId fixed: ek ticket ke liye duplicate job nahi banega (':' allowed nahi, isliye '-')
  await triageQueue.add('triage-ticket', { ticketId }, { jobId: `triage-${ticketId}` });
}

export async function enqueueEmbed(articleId: string) {
  // Har save par naya jobId: article baar-baar edit hota hai, purana completed job same id ko block kar deta
  await embedQueue.add('embed-article', { articleId }, { jobId: `embed-${articleId}-${Date.now()}` });
}

// Failed/atke hue triage ko dobara queue karna. Purana job Redis mein ho toh add() ignore ho jata hai, isliye pehle hatao
export async function requeueTriage(ticketId: string) {
  const jobId = `triage-${ticketId}`;
  try {
    await (await triageQueue.getJob(jobId))?.remove();
  } catch {
    /* job abhi active hai: chhod do */
  }
  await triageQueue.add('triage-ticket', { ticketId }, { jobId });
}