import type OpenAI from 'openai';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { LlmError } from './errors.js';
import { OpenAiCompatibleClient, type LlmConfig } from './openai-client.js';

const cfg: LlmConfig = {
  baseURL: 'http://fake',
  apiKey: 'k',
  chatModel: 'test-model',
  embedModel: 'test-embed',
  embedDimensions: 3,
  timeoutMs: 1000,
  maxRetries: 0,
};

const Schema = z.object({ category: z.enum(['billing', 'other']) });

function fakeOpenAI(chatReplies: string[], vector = [0.1, 0.2, 0.3]) {
  const create = vi.fn(async () => ({
    choices: [{ message: { content: chatReplies.shift() ?? '' } }],
    usage: { prompt_tokens: 10, completion_tokens: 5 },
  }));
  const embeddings = { create: vi.fn(async () => ({ data: [{ index: 0, embedding: vector }] })) };
  const openai = { chat: { completions: { create } }, embeddings } as unknown as OpenAI;
  return { openai, create };
}

describe('OpenAiCompatibleClient.complete', () => {
  it('returns validated data on first try', async () => {
    const { openai, create } = fakeOpenAI(['{"category":"billing"}']);
    const llm = new OpenAiCompatibleClient(cfg, openai);

    const res = await llm.complete({ system: 's', user: 'u', schema: Schema, maxTokens: 50 });

    expect(res.data).toEqual({ category: 'billing' });
    expect(res.usage).toEqual({ inputTokens: 10, outputTokens: 5 });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('retries once when the model returns an invalid category, and sums usage', async () => {
    const { openai, create } = fakeOpenAI(['{"category":"banana"}', '{"category":"other"}']);
    const llm = new OpenAiCompatibleClient(cfg, openai);

    const res = await llm.complete({ system: 's', user: 'u', schema: Schema, maxTokens: 50 });

    expect(res.data.category).toBe('other');
    expect(create).toHaveBeenCalledTimes(2);
    expect(res.usage).toEqual({ inputTokens: 20, outputTokens: 10 });
  });

  it('retries once when the model returns non-JSON', async () => {
    const { openai, create } = fakeOpenAI(['sorry, I cannot', '{"category":"billing"}']);
    const llm = new OpenAiCompatibleClient(cfg, openai);

    const res = await llm.complete({ system: 's', user: 'u', schema: Schema, maxTokens: 50 });

    expect(res.data.category).toBe('billing');
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('throws LlmError(invalid_output) after two bad replies', async () => {
    const { openai, create } = fakeOpenAI(['{"category":"x"}', '{"category":"y"}']);
    const llm = new OpenAiCompatibleClient(cfg, openai);

    const p = llm.complete({ system: 's', user: 'u', schema: Schema, maxTokens: 50 });

    await expect(p).rejects.toBeInstanceOf(LlmError);
    await expect(p).rejects.toMatchObject({ code: 'invalid_output' });
    expect(create).toHaveBeenCalledTimes(2);
  });
});

describe('OpenAiCompatibleClient.embed', () => {
  it('returns vectors of the configured dimension', async () => {
    const { openai } = fakeOpenAI([]);
    const llm = new OpenAiCompatibleClient(cfg, openai);
    expect(await llm.embed(['hello'])).toEqual([[0.1, 0.2, 0.3]]);
  });

  it('rejects a vector with the wrong dimension', async () => {
    const { openai } = fakeOpenAI([], [0.1, 0.2]);
    const llm = new OpenAiCompatibleClient(cfg, openai);
    await expect(llm.embed(['hello'])).rejects.toThrow(/dimension/i);
  });
});