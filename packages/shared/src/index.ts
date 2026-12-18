import { z } from 'zod';

export const TRIAGE_QUEUE = 'triage-ticket';
export const EMBED_QUEUE = 'embed-article'; // Day 8 mein use hoga

export const TriageJobSchema = z.object({ ticketId: z.string().min(1) });
export type TriageJob = z.infer<typeof TriageJobSchema>;


export const SentimentSchema = z.enum(['positive', 'neutral', 'negative']);
export const TriageStatusSchema = z.enum(['pending', 'done', 'triage_failed']);
export type TriageStatus = z.infer<typeof TriageStatusSchema>;


export const RoleSchema = z.enum(['customer', 'agent', 'admin']);

export const TicketStatusSchema = z.enum(['open', 'in_progress', 'resolved', 'closed']);
export const PrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);
export const CategorySchema = z.enum(['billing', 'technical', 'account', 'feature_request', 'other']);

export type Role = z.infer<typeof RoleSchema>;
export type TicketStatus = z.infer<typeof TicketStatusSchema>;


// export const TriageSchema = z.object({
//   category: z.enum(['billing', 'technical', 'account', 'feature_request', 'other']),
//   priority: z.enum(['low', 'medium', 'high', 'urgent']),
//   sentiment: z.enum(['positive', 'neutral', 'negative']),
//   summary: z.string().max(300),
// });

// export const TriageSchema = z.object({
//   category: CategorySchema,
//   priority: PrioritySchema,
//   sentiment: z.enum(['positive', 'neutral', 'negative']),
//   summary: z.string().max(300),
// });

export const TriageSchema = z.object({
  category: CategorySchema,
  priority: PrioritySchema,
  sentiment: SentimentSchema,
  summary: z.string().max(300),
});

export type Triage = z.infer<typeof TriageSchema>;

// export const SignupSchema = z.object({
//   email: z.string().trim().toLowerCase().email(),
//   password: z.string().min(8).max(72), // bcrypt 72 bytes tak hi padhta hai
// });
export const SignupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72), // bcrypt 72 bytes tak hi padhta hai
});
export type SignupInput = z.infer<typeof SignupSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RefreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const CreateTicketSchema = z.object({
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(1).max(5000),
});
export type CreateTicketInput = z.infer<typeof CreateTicketSchema>;

export const ListTicketsQuerySchema = z.object({
  status: TicketStatusSchema.optional(),
  priority: PrioritySchema.optional(),
  category: CategorySchema.optional(),
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type ListTicketsQuery = z.infer<typeof ListTicketsQuerySchema>;

export const UpdateTicketSchema = z
  .object({
    status: TicketStatusSchema.optional(),
    priority: PrioritySchema.optional(),
    category: CategorySchema.nullable().optional(),
    assigneeId: z.string().min(1).nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'At least one field is required' });
export type UpdateTicketInput = z.infer<typeof UpdateTicketSchema>;

export const CreateMessageSchema = z.object({
  body: z.string().trim().min(1).max(5000),
});
export type CreateMessageInput = z.infer<typeof CreateMessageSchema>;


// api aur worker dono ek hi job options use karte hain
export const TRIAGE_JOB_OPTIONS = {
  attempts: 3,
  backoff: { type: 'exponential', delay: 5000 },
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 5000 }, // failed jobs dikhte rahein aur dobara chal sakein
} as const;

// API ke ticket cache ki key: worker ko bhi yahi delete karni hai
// export const cacheKeys = {
//   ticket: (id: string) => `ticket:${id}`,
// };
export const cacheKeys = {
  ticket: (id: string) => `ticket:${id}`,
  kbVersion: 'kb:version',
  kbSearch: (version: string, hash: string) => `kbsearch:${version}:${hash}`,
};

export function redisConnectionFromUrl(url: string) {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: Number(u.port || 6379),
    username: u.username ? decodeURIComponent(u.username) : undefined,
    password: u.password ? decodeURIComponent(u.password) : undefined,
  };
}

// ---------- Knowledge base ----------
export const KbArticleInputSchema = z.object({
  title: z.string().trim().min(3).max(200),
  content: z.string().trim().min(20).max(50000),
});
export type KbArticleInput = z.infer<typeof KbArticleInputSchema>;

export const EmbedJobSchema = z.object({ articleId: z.string().min(1) });
export type EmbedJob = z.infer<typeof EmbedJobSchema>;

export const EMBED_JOB_OPTIONS = { ...TRIAGE_JOB_OPTIONS } as const; // 3 attempts, 5s/10s backoff


export const KbSearchQuerySchema = z.object({
  q: z.string().trim().min(2).max(300),
  limit: z.coerce.number().int().min(1).max(10).default(5),
});
export type KbSearchQuery = z.infer<typeof KbSearchQuerySchema>;

export type KbSearchHit = {
  articleId: string;
  title: string;
  chunkIndex: number;
  content: string;
  similarity: number;
};
export type KbSearchResult = { query: string; results: KbSearchHit[]; cache: 'hit' | 'miss' };