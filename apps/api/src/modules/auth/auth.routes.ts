import { Router } from 'express';
import { LoginSchema, RefreshSchema, SignupSchema } from '@helpdesk/shared';
import { validateBody } from '../../middlewares/validate.js';
import { authenticate } from '../../middlewares/auth.js';
import * as auth from './auth.service.js';

export const authRouter = Router();

authRouter.post('/signup', validateBody(SignupSchema), async (req, res) => {
  res.status(201).json(await auth.signup(req.body));
});

authRouter.post('/login', validateBody(LoginSchema), async (req, res) => {
  res.json(await auth.login(req.body));
});

authRouter.post('/refresh', validateBody(RefreshSchema), async (req, res) => {
  res.json(await auth.refresh(req.body.refreshToken));
});

authRouter.get('/me', authenticate, async (req, res) => {
  res.json(await auth.me(req.user!.id));
});