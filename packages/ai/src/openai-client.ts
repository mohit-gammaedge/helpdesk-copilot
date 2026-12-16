import OpenAI from 'openai';
import { z } from 'zod';
import { LlmError } from './errors.js';
import type { ChatArgs, CompleteResult, LlmClient } from './types.js';

export type LlmConfig = {
  baseURL: string;
  apiKey: string;
  chatModel: string;
  embedModel: string;
  embedDimensions: number;
  timeoutMs: number;
  maxRetries: number;
};

export function loadLlmConfig(env: NodeJS.ProcessEnv = process.env): LlmConfig {
  const need = (k: string) => {
    const v = env[k];
    if (!v) throw new Error(`Missing env variable: ${k}`);
    return v;
  };
  return {
    baseURL: need('LLM_BASE_URL'),
    apiKey: env.LLM_API_KEY || 'ollama', // Ollama key ignore karta hai, SDK ko value chahiye
    chatModel: need('LLM_CHAT_MODEL'),
    embedModel: need('LLM_EMBED_MODEL'),
    embedDimensions: Number(env.EMBED_DIMENSIONS ?? 768),
    timeoutMs: Number(env.LLM_TIMEOUT_MS ?? 60000),
    maxRetries: Number(env.LLM_MAX_RETRIES ?? 2),
  };
}

function toLlmError(e: unknown): LlmError {
  if (e instanceof LlmError) return e;
  if (e instanceof OpenAI.APIConnectionTimeoutError) return new LlmError('timeout', 'LLM request timed out', e);
  if (e instanceof OpenAI.RateLimitError) return new LlmError('rate_limit', 'LLM rate limit hit (429)', e);
  const msg = e instanceof Error ? e.message : String(e);
  return new LlmError('provider', `LLM provider error: ${msg}`, e);
}

function toJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const js = z.toJSONSchema(schema) as Record<string, unknown>;
  delete js.$schema;
  return js;
}

const describeIssues = (err: z.ZodError) =>
  err.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; ');

export class OpenAiCompatibleClient implements LlmClient {
  private readonly openai: OpenAI;

  // openai ko bahar se de sakte ho: tests mein fake client yahin se jata hai
  constructor(
    private readonly cfg: LlmConfig,
    openai?: OpenAI,
  ) {
    this.openai =
      openai ??
      new OpenAI({
        baseURL: cfg.baseURL,
        apiKey: cfg.apiKey,
        timeout: cfg.timeoutMs, // har request par timeout
        maxRetries: cfg.maxRetries, // 429 / 5xx / connection error par SDK khud backoff ke saath retry karta hai
      });
  }

  async complete<T>({ system, user, schema, maxTokens, model }: ChatArgs & { schema: z.ZodType<T> }): Promise<CompleteResult<T>> {
    const useModel = model ?? this.cfg.chatModel;
    const jsonSchema = toJsonSchema(schema);
    const started = Date.now();
    const usage = { inputTokens: 0, outputTokens: 0 };
    let lastProblem = '';

    // Attempt 1 normal, attempt 2 validation error ke saath (brief: "retry once with the error")
    for (let attempt = 0; attempt < 2; attempt++) {
      const userContent =
        attempt === 0
          ? user
          : `${user}\n\nYour previous reply was invalid (${lastProblem}). Reply again with ONLY valid JSON that matches the schema.`;

      let content: string;
      try {
        const res = await this.openai.chat.completions.create({
          model: useModel,
          max_tokens: maxTokens,
          temperature: 0, // triage mein same input = same output
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: userContent },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: { name: 'response', schema: jsonSchema, strict: true },
          },
        });
        usage.inputTokens += res.usage?.prompt_tokens ?? 0;
        usage.outputTokens += res.usage?.completion_tokens ?? 0;
        content = res.choices[0]?.message?.content ?? '';
      } catch (e) {
        throw toLlmError(e);
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        lastProblem = 'not valid JSON';
        continue;
      }

      // Model ke promise par bharosa nahi: zod se khud validate karte hain
      const result = schema.safeParse(parsed);
      if (result.success) {
        return { data: result.data, usage, model: useModel, latencyMs: Date.now() - started };
      }
      lastProblem = describeIssues(result.error);
    }

    throw new LlmError('invalid_output', `Model output failed validation twice: ${lastProblem}`);
  }

  async *stream({ system, user, maxTokens, model }: ChatArgs): AsyncIterable<string> {
    try {
      const s = await this.openai.chat.completions.create({
        model: model ?? this.cfg.chatModel,
        max_tokens: maxTokens,
        stream: true,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      });
      for await (const chunk of s) {
        const token = chunk.choices[0]?.delta?.content;
        if (token) yield token;
      }
    } catch (e) {
      throw toLlmError(e);
    }
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    try {
      const res = await this.openai.embeddings.create({
        model: this.cfg.embedModel,
        input: texts,
        encoding_format: 'float',
      });
      const vectors = [...res.data].sort((a, b) => a.index - b.index).map((d) => d.embedding);
      // Galat dimension ka vector DB mein gaya toh poori KB search kharab: yahin rok do
      for (const v of vectors) {
        if (v.length !== this.cfg.embedDimensions) {
          throw new LlmError('provider', `Embedding dimension mismatch: got ${v.length}, expected ${this.cfg.embedDimensions}`);
        }
      }
      return vectors;
    } catch (e) {
      throw toLlmError(e);
    }
  }
}