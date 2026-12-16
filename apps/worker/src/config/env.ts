import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).default(1),
  LLM_TRIAGE_MODEL: z.string().optional(),
});

export const env = EnvSchema.parse(process.env);