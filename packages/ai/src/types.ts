import type { z } from 'zod';

export type Usage = { inputTokens: number; outputTokens: number };

export type CompleteResult<T> = {
  data: T;
  usage: Usage;
  model: string;
  latencyMs: number;
};

export type ChatArgs = {
  system: string;
  user: string;
  maxTokens: number;
  model?: string; // triage ke liye chhota model, drafts ke liye bada
};

// Provider badalna ho toh sirf ek nayi class likhni padegi
export interface LlmClient {
  complete<T>(args: ChatArgs & { schema: z.ZodType<T> }): Promise<CompleteResult<T>>;
  stream(args: ChatArgs): AsyncIterable<string>;
  embed(texts: string[]): Promise<number[][]>;
}