import { LlmError } from '@helpdesk/ai';
import { describe, expect, it, vi } from 'vitest';
import { markEmbedFailed, processEmbed, type EmbedDeps } from './embed.js';

const article = {
  id: 'a1',
  title: 'Password reset',
  content: 'Open the login page and click Forgot password.\n\nWe will email you a reset link.',
};

function setup(opts: { article?: unknown; embedError?: Error } = {}) {
  const executeRaw = vi.fn(async (..._args: unknown[]) => 1);
  const articleUpdate = vi.fn(async () => ({}));
  const tx = { $executeRaw: executeRaw, kbArticle: { update: articleUpdate } };
  const transaction = vi.fn(async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx));
  const create = vi.fn(async () => ({}));
  const updateMany = vi.fn(async () => ({ count: 1 }));
  const db = {
    kbArticle: { findUnique: vi.fn(async () => (opts.article === undefined ? article : opts.article)), updateMany },
    aiRun: { create },
    $transaction: transaction,
  } as unknown as EmbedDeps['db'];

  const embed = vi.fn(async (texts: string[]) => {
    if (opts.embedError) throw opts.embedError;
    return texts.map(() => [0.1, 0.2, 0.3]);
  });
  const llm = { embed, complete: vi.fn(), stream: vi.fn() } as unknown as EmbedDeps['llm'];

  return { deps: { db, llm, model: 'nomic-embed-text' } satisfies EmbedDeps, embed, executeRaw, articleUpdate, create, updateMany, transaction };
}

const sqlOf = (call: unknown[]) => (call[0] as readonly string[]).join('?');

describe('processEmbed', () => {
  it('embeds with the search_document prefix and replaces the chunks in one transaction', async () => {
    const t = setup();
    const result = await processEmbed('a1', t.deps);

    expect(result).toEqual({ chunks: 1 });
    expect((t.embed.mock.calls[0]![0] as string[])[0]).toMatch(/^search_document: Password reset\n/);
    expect(t.transaction).toHaveBeenCalledTimes(1);
    expect(sqlOf(t.executeRaw.mock.calls[0]!)).toContain('DELETE FROM kb_chunks'); // pehle purane chunks
    expect(sqlOf(t.executeRaw.mock.calls[1]!)).toContain('INSERT INTO kb_chunks');
    expect(t.articleUpdate).toHaveBeenCalledWith({ where: { id: 'a1' }, data: { embedStatus: 'ready' } });
    expect(t.create).toHaveBeenCalledWith({ data: expect.objectContaining({ kind: 'embed', status: 'success' }) });
  });

  it('is idempotent: every run deletes the old chunks first', async () => {
    const t = setup();
    await processEmbed('a1', t.deps);
    await processEmbed('a1', t.deps);

    const deletes = t.executeRaw.mock.calls.filter((c) => sqlOf(c).includes('DELETE FROM kb_chunks'));
    expect(deletes).toHaveLength(2);
  });

  it('on embedding failure: logs a failed run, rethrows, and does not touch the chunks', async () => {
    const t = setup({ embedError: new LlmError('provider', 'Connection error') });

    await expect(processEmbed('a1', t.deps)).rejects.toThrow(/Connection error/);
    expect(t.transaction).not.toHaveBeenCalled();
    expect(t.create).toHaveBeenCalledWith({ data: expect.objectContaining({ kind: 'embed', status: 'failed' }) });
  });

  it('does nothing when the article no longer exists', async () => {
    const t = setup({ article: null });
    await expect(processEmbed('a1', t.deps)).resolves.toBeUndefined();
    expect(t.embed).not.toHaveBeenCalled();
  });
});

describe('markEmbedFailed', () => {
  it('sets embed_status = failed', async () => {
    const t = setup();
    await markEmbedFailed('a1', t.deps.db);
    expect(t.updateMany).toHaveBeenCalledWith({ where: { id: 'a1' }, data: { embedStatus: 'failed' } });
  });
});