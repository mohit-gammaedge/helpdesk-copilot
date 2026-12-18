import { createHash } from 'node:crypto';
import { LlmError } from '@helpdesk/ai';
import { cacheKeys, type KbSearchHit, type KbSearchResult } from '@helpdesk/shared';
import { cacheGet, cacheSet, kbVersion } from '../../lib/cache.js';
import { AppError } from '../../lib/errors.js';
import { getLlm } from '../../lib/llm.js';
import { prisma } from '../../lib/prisma.js';

const DEFAULT_MIN_SIMILARITY = Number(process.env.KB_MIN_SIMILARITY ?? 0.5);
const CACHE_TTL = Number(process.env.KB_SEARCH_CACHE_TTL ?? 300);

const toVector = (v: number[]) => `[${v.join(',')}]`; // pgvector ka text format
const normalize = (q: string) => q.toLowerCase().replace(/\s+/g, ' ').trim();

type Row = { articleId: string; title: string; chunkIndex: number; content: string; distance: number };

export async function searchKb(
  q: string,
  limit = 5,
  opts: { minSimilarity?: number } = {},
): Promise<KbSearchResult> {
  const min = opts.minSimilarity ?? DEFAULT_MIN_SIMILARITY;
  const query = normalize(q);
  const hash = createHash('sha256').update(`${limit}|${min}|${query}`).digest('hex');
  const key = cacheKeys.kbSearch(await kbVersion(), hash);

  const cached = await cacheGet<KbSearchHit[]>(key);
  if (cached) return { query, results: cached, cache: 'hit' };

  // Query embed karna LLM server (Ollama) par depend karta hai
  let vec: number[];
  try {
    const [v] = await getLlm().embed([`search_query: ${query}`]);
    if (!v) throw new Error('Empty embedding');
    vec = v;
  } catch (e) {
    if (e instanceof LlmError) throw new AppError(503, 'AI search is temporarily unavailable', 'LLM_UNAVAILABLE');
    throw e;
  }

  const literal = toVector(vec);
  // <=> = cosine distance. Yehi operator HNSW index (vector_cosine_ops) ka hai
  const rows = await prisma.$queryRaw<Row[]>`
    SELECT c.article_id AS "articleId", a.title, c.chunk_index AS "chunkIndex", c.content,
           (c.embedding <=> ${literal}::vector) AS distance
    FROM kb_chunks c
    JOIN kb_articles a ON a.id = c.article_id
    ORDER BY c.embedding <=> ${literal}::vector
    LIMIT ${limit}`;

  const results: KbSearchHit[] = rows
    .map((r) => ({
      articleId: r.articleId,
      title: r.title,
      chunkIndex: r.chunkIndex,
      content: r.content,
      similarity: Math.round((1 - r.distance) * 1000) / 1000,
    }))
    .filter((r) => r.similarity >= min);

  await cacheSet(key, results, CACHE_TTL); // khali result bhi cache hota hai
  return { query, results, cache: 'miss' };
}