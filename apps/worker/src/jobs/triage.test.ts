import { LlmError, triageCacheKey } from '@helpdesk/ai';
import { describe, expect, it, vi } from 'vitest';
import { markTriageFailed, processTriage, type TriageDeps } from './triage.js';

const triage = { category: 'billing', priority: 'high', sentiment: 'negative', summary: 'Charged twice.' } as const;
const ticket = { id: 't1', subject: 'Refund', body: 'Charged twice', triageStatus: 'pending' };

function setup(opts: { ticket?: unknown; cached?: boolean; llmError?: Error } = {}) {
  const update = vi.fn(async () => ({}));
  const create = vi.fn(async () => ({}));
  const db = {
    ticket: { findUnique: vi.fn(async () => (opts.ticket === undefined ? ticket : opts.ticket)), update },
    aiRun: { create },
  } as unknown as TriageDeps['db'];

  const store = new Map<string, string>();
  if (opts.cached) store.set(triageCacheKey(ticket.subject, ticket.body), JSON.stringify(triage));
  const set = vi.fn(async (k: string, v: string) => (store.set(k, v), 'OK'));
  const del = vi.fn(async (k: string) => (store.delete(k) ? 1 : 0));
  const redis = { get: vi.fn(async (k: string) => store.get(k) ?? null), set, del } as unknown as TriageDeps['redis'];

  const complete = vi.fn(async () => {
    if (opts.llmError) throw opts.llmError;
    return { data: triage, usage: { inputTokens: 50, outputTokens: 20 }, model: 'm', latencyMs: 5 };
  });
  const llm = { complete, stream: vi.fn(), embed: vi.fn() } as unknown as TriageDeps['llm'];

  return { deps: { db, redis, llm, model: 'm' } satisfies TriageDeps, update, create, set, del, complete };
}

describe('processTriage', () => {
  it('cache miss: calls the LLM, caches the result, saves triage, invalidates the ticket cache', async () => {
    const t = setup();
    await processTriage('t1', t.deps);

    expect(t.complete).toHaveBeenCalledTimes(1);
    expect(t.set).toHaveBeenCalledWith(expect.stringMatching(/^triage:/), expect.any(String), 'EX', expect.any(Number));
    expect(t.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ triageStatus: 'done', category: 'billing', aiCategory: 'billing' }) }),
    );
    expect(t.del).toHaveBeenCalledWith('ticket:t1');
    expect(t.create).toHaveBeenCalledWith({ data: expect.objectContaining({ status: 'success', cacheHit: false, inputTokens: 50 }) });
  });

  it('cache hit: does not call the LLM and logs cacheHit with zero tokens', async () => {
    const t = setup({ cached: true });
    await processTriage('t1', t.deps);

    expect(t.complete).not.toHaveBeenCalled();
    expect(t.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ triageStatus: 'done' }) }));
    expect(t.create).toHaveBeenCalledWith({ data: expect.objectContaining({ cacheHit: true, inputTokens: 0 }) });
  });

  it('LLM failure: logs a failed run and rethrows so BullMQ can retry', async () => {
    const t = setup({ llmError: new LlmError('timeout', 'LLM request timed out') });

    await expect(processTriage('t1', t.deps)).rejects.toThrow(/timed out/);
    expect(t.create).toHaveBeenCalledWith({ data: expect.objectContaining({ status: 'failed' }) });
    expect(t.update).not.toHaveBeenCalled();
  });

  it('skips tickets that are already triaged (idempotent)', async () => {
    const t = setup({ ticket: { ...ticket, triageStatus: 'done' } });
    await processTriage('t1', t.deps);
    expect(t.complete).not.toHaveBeenCalled();
    expect(t.update).not.toHaveBeenCalled();
  });

  it('does not throw when the ticket no longer exists', async () => {
    const t = setup({ ticket: null });
    await expect(processTriage('t1', t.deps)).resolves.toBeUndefined();
    expect(t.complete).not.toHaveBeenCalled();
  });
});

describe('markTriageFailed', () => {
  it('sets triage_failed and clears the ticket cache', async () => {
    const t = setup();
    await markTriageFailed('t1', t.deps);
    expect(t.update).toHaveBeenCalledWith({ where: { id: 't1' }, data: { triageStatus: 'triage_failed' } });
    expect(t.del).toHaveBeenCalledWith('ticket:t1');
  });
});