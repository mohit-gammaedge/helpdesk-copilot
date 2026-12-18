import { randomUUID } from 'node:crypto';
import { chunkText, type LlmClient } from '@helpdesk/ai';
import type { PrismaClient } from '../generated/prisma/client.js';
import { cacheKeys } from '@helpdesk/shared';
import type { Redis } from 'ioredis';

export const EMBED_VERSION = 'embed-v1';
const BATCH_SIZE = 16;
const toVector = (v: number[]) => `[${v.join(',')}]`; // pgvector ka text format

// export type EmbedDeps = {
//   db: Pick<PrismaClient, 'kbArticle' | 'aiRun' | '$transaction'>;
//   llm: LlmClient;
//   model: string;
// };

export type EmbedDeps = {
  db: Pick<PrismaClient, 'kbArticle' | 'aiRun' | '$transaction'>;
  redis: Pick<Redis, 'incr'>;
  llm: LlmClient;
  model: string;
};

async function logRun(
  db: EmbedDeps['db'],
  data: { model: string; status: 'success' | 'failed'; inputTokens: number; latencyMs: number; error?: string },
) {
  try {
    await db.aiRun.create({
      data: { ...data, kind: 'embed', promptVersion: EMBED_VERSION, error: data.error?.slice(0, 300) },
    });
  } catch (e) {
    console.warn('[embed] ai_runs log failed:', (e as Error).message);
  }
}

export async function processEmbed(articleId: string, deps: EmbedDeps) {
  // const { db, llm, model } = deps;
  const { db, redis, llm, model } = deps;

  const article = await db.kbArticle.findUnique({
    where: { id: articleId },
    select: { id: true, title: true, content: true },
  });
  if (!article) {
    console.warn(`[embed] article ${articleId} not found (deleted?), skipping`);
    return;
  }

  const started = Date.now();
  const chunks = chunkText(article.content);
  const inputs = chunks.map((c) => `search_document: ${article.title}\n${c}`);
  const approxTokens = Math.ceil(inputs.join('').length / 4);

  try {
    const vectors: number[][] = [];
    for (let i = 0; i < inputs.length; i += BATCH_SIZE) {
      vectors.push(...(await llm.embed(inputs.slice(i, i + BATCH_SIZE))));
    }
    if (vectors.length !== chunks.length) {
      throw new Error(`Embedding count mismatch: ${vectors.length} vectors for ${chunks.length} chunks`);
    }

    // Sab ek transaction mein: job dobara chale toh bhi duplicate ya adhoore chunks nahi
    await db.$transaction(
      async (tx) => {
        await tx.$executeRaw`DELETE FROM kb_chunks WHERE article_id = ${article.id}`;
        for (let i = 0; i < chunks.length; i++) {
          await tx.$executeRaw`
            INSERT INTO kb_chunks (id, article_id, chunk_index, content, embedding)
            VALUES (${randomUUID()}, ${article.id}, ${i}, ${chunks[i]!}, ${toVector(vectors[i]!)}::vector)`;
        }
        await tx.kbArticle.update({ where: { id: article.id }, data: { embedStatus: 'ready' } });
      },
      { timeout: 20_000 },
    );
  } catch (err) {
    await logRun(db, {
      model, status: 'failed', inputTokens: approxTokens, latencyMs: Date.now() - started,
      error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    });
    throw err; // BullMQ backoff ke saath dobara try karega
  }

  await logRun(db, { model, status: 'success', inputTokens: approxTokens, latencyMs: Date.now() - started });
  return { chunks: chunks.length };
}

// 3 attempts ke baad: updateMany isliye ki article beech mein delete ho gaya ho toh error na aaye
export async function markEmbedFailed(articleId: string, db: Pick<PrismaClient, 'kbArticle'>) {
  await db.kbArticle.updateMany({ where: { id: articleId }, data: { embedStatus: 'failed' } });
}