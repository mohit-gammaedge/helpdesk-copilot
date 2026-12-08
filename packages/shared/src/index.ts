import { z } from 'zod';

export const RoleSchema = z.enum(['customer', 'agent', 'admin']);
export type Role = z.infer<typeof RoleSchema>;

export const TriageSchema = z.object({
  category: z.enum(['billing', 'technical', 'account', 'feature_request', 'other']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  summary: z.string().max(300),
});
export type Triage = z.infer<typeof TriageSchema>;
