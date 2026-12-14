import { z } from 'zod';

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