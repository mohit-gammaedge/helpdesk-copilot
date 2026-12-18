// export type Role = 'customer' | 'agent' | 'admin';
// export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
// export type Priority = 'low' | 'medium' | 'high' | 'urgent';

// export type User = { id: string; email: string; role: Role };
// export type Tokens = { accessToken: string; refreshToken: string };
// export type AuthResponse = Tokens & { user: User };

// export type TicketSummary = {
//   id: string;
//   subject: string;
//   status: TicketStatus;
//   priority: Priority;
//   category: string | null;
//   createdAt: string;
//   customer: { id: string; email: string };
// };

// export type Message = {
//   id: string;
//   body: string;
//   source: string;
//   createdAt: string;
//   author: { id: string; email: string; role: Role };
// };

// export type TicketDetail = TicketSummary & { body: string; messages: Message[] };

// export type TicketFilters = { status?: TicketStatus; priority?: Priority; category?: string };

export type Role = 'customer' | 'agent' | 'admin';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TriageStatus = 'pending' | 'done' | 'triage_failed';
export type Sentiment = 'positive' | 'neutral' | 'negative';

export type EmbedStatus = 'pending' | 'ready' | 'failed';


export type User = { id: string; name: string; email: string; role: Role };
export type Tokens = { accessToken: string; refreshToken: string };
export type AuthResponse = Tokens & { user: User };

type Person = { id: string; name: string; email: string };

export type TicketSummary = {
  id: string;
  subject: string;
  status: TicketStatus;
  priority: Priority;
  category: string | null;
  createdAt: string;
  customer: Person;
  aiCategory: string | null;
  aiPriority: Priority | null;
  triageStatus: TriageStatus;
};

export type Message = {
  id: string;
  body: string;
  source: string;
  createdAt: string;
  author: Person & { role: Role };
};

// export type TicketDetail = TicketSummary & { body: string; messages: Message[] };
export type TicketDetail = TicketSummary & {
  body: string;
  messages: Message[];
  aiSummary: string | null;
  aiSentiment: Sentiment | null;
};
export type TicketFilters = { status?: TicketStatus; priority?: Priority; category?: string };
export type TicketStats = Record<TicketStatus, number> & { total: number };

export type KbArticleSummary = {
  id: string;
  title: string;
  embedStatus: EmbedStatus;
  createdAt: string;
  updatedAt: string;
  _count: { chunks: number };
};
export type KbArticleDetail = KbArticleSummary & { content: string };
export type KbArticleInput = { title: string; content: string };