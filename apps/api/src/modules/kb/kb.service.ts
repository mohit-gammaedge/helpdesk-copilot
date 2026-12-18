import type { KbArticleInput } from '@helpdesk/shared';
import { notFound } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { enqueueEmbed } from '../../lib/queues.js';
import { bumpKbVersion } from '../../lib/cache.js';

// Redis down ho toh bhi article save rehna chahiye; embed_status 'pending' rahega aur admin re-embed kar sakta hai
async function tryEnqueue(id: string) {
  try {
    await enqueueEmbed(id);
  } catch (e) {
    console.error('[kb] enqueue embed failed for', id, (e as Error).message);
  }
}

const listSelect = {
  id: true,
  title: true,
  embedStatus: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { chunks: true } },
} as const;

export const listArticles = () => prisma.kbArticle.findMany({ orderBy: { updatedAt: 'desc' }, select: listSelect });

export async function getArticle(id: string) {
  const article = await prisma.kbArticle.findUnique({ where: { id }, select: { ...listSelect, content: true } });
  if (!article) throw notFound('Article not found');
  return article;
}

export async function createArticle(input: KbArticleInput) {
  const article = await prisma.kbArticle.create({ data: input });
  await tryEnqueue(article.id);
  return article;
}

export async function updateArticle(id: string, input: KbArticleInput) {
  await getArticle(id); // 404 check
  // Content badla hai: embedding dobara hogi, tab tak status 'pending' (purane chunks search mein rehte hain)
  const article = await prisma.kbArticle.update({ where: { id }, data: { ...input, embedStatus: 'pending' } });
  await tryEnqueue(id);
  return article;
}

// export async function deleteArticle(id: string) {
//   await getArticle(id);
//   await prisma.kbArticle.delete({ where: { id } }); // onDelete: Cascade se chunks bhi hat jaate hain
// }

export async function deleteArticle(id: string) {
  await getArticle(id);
  await prisma.kbArticle.delete({ where: { id } }); // onDelete: Cascade se chunks bhi hat jaate hain
  await bumpKbVersion();
}

// Failed ya atke hue embedding ko dobara chalane ke liye
export async function reembedArticle(id: string) {
  await getArticle(id);
  const article = await prisma.kbArticle.update({ where: { id }, data: { embedStatus: 'pending' } });
  await tryEnqueue(id);
  return article;
}