import { Queue } from 'bullmq';
import { TRIAGE_JOB_OPTIONS, TRIAGE_QUEUE, redisConnectionFromUrl, type TriageJob } from '@helpdesk/shared';
import { env } from '../config/env.js';

export const triageQueue = new Queue<TriageJob>(TRIAGE_QUEUE, {
  connection: redisConnectionFromUrl(env.REDIS_URL),
  defaultJobOptions: TRIAGE_JOB_OPTIONS,
});

// Redis down hone par 'error' listener na ho toh process crash ho sakta hai
triageQueue.on('error', (e) => console.warn('[queue] triage:', e.message));

export async function enqueueTriage(ticketId: string) {
  // jobId fixed: ek ticket ke liye duplicate job nahi banega (':' allowed nahi hota, isliye '-')
  await triageQueue.add('triage-ticket', { ticketId }, { jobId: `triage-${ticketId}` });
}