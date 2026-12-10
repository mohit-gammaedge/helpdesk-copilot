import jwt from 'jsonwebtoken';
import type { Role } from '@helpdesk/shared';
import { env } from '../../config/env.js';
import { unauthorized } from '../../lib/errors.js';

export type TokenPayload = { sub: string; role: Role; type: 'access' | 'refresh' };

export const signAccessToken = (user: { id: string; role: Role }) =>
  jwt.sign({ sub: user.id, role: user.role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });

export const signRefreshToken = (user: { id: string; role: Role }) =>
  jwt.sign({ sub: user.id, role: user.role, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });

export function verifyToken(token: string, kind: 'access' | 'refresh'): TokenPayload {
  const secret = kind === 'access' ? env.JWT_ACCESS_SECRET : env.JWT_REFRESH_SECRET;
  try {
    const payload = jwt.verify(token, secret) as TokenPayload;
    if (payload.type !== kind) throw new Error('wrong token type');
    return payload;
  } catch {
    throw unauthorized('Invalid or expired token');
  }
}