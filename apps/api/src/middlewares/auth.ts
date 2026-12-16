import type { RequestHandler } from 'express';
import type { Role } from '@helpdesk/shared';
import { forbidden, unauthorized } from '../lib/errors.js';
import { verifyToken } from '../modules/auth/tokens.js';

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw unauthorized('Missing token');
  const payload = verifyToken(header.slice(7), 'access');
  req.user = { id: payload.sub, role: payload.role };
  next();
};

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw unauthorized();
    if (!roles.includes(req.user.role)) throw forbidden('Insufficient permissions');
    next();
  };