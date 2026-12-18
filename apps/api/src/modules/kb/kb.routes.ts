import { Router } from 'express';
import { KbArticleInputSchema,KbSearchQuerySchema } from '@helpdesk/shared';
import { authenticate, requireRole } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import * as kb from './kb.service.js';
import { searchKb } from './kb.search.js';

export const kbRouter = Router();
kbRouter.use(authenticate);

kbRouter.get('/search', requireRole('agent', 'admin'), async (req, res) => {
  // Express 5 mein req.query read-only hai, isliye yahin parse karte hain
  const { q, limit } = KbSearchQuerySchema.parse(req.query);
  res.json(await searchKb(q, limit));
});

// Padhna: agent + admin. Likhna: sirf admin
kbRouter.get('/articles', requireRole('agent', 'admin'), async (_req, res) => {
  res.json(await kb.listArticles());
});

kbRouter.get('/articles/:id', requireRole('agent', 'admin'), async (req, res) => {
  const { id } = req.params as { id: string };
  res.json(await kb.getArticle(id));
});

kbRouter.post('/articles', requireRole('admin'), validateBody(KbArticleInputSchema), async (req, res) => {
  res.status(201).json(await kb.createArticle(req.body));
});

kbRouter.put('/articles/:id', requireRole('admin'), validateBody(KbArticleInputSchema), async (req, res) => {
  const { id } = req.params as { id: string };
  res.json(await kb.updateArticle(id, req.body));
});

kbRouter.delete('/articles/:id', requireRole('admin'), async (req, res) => {
  const { id } = req.params as { id: string };
  await kb.deleteArticle(id);
  res.status(204).end();
});

kbRouter.post('/articles/:id/reembed', requireRole('admin'), async (req, res) => {
  const { id } = req.params as { id: string };
  res.status(202).json(await kb.reembedArticle(id));
});