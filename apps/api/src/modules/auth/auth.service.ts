import bcrypt from 'bcrypt';
import type { LoginInput, SignupInput } from '@helpdesk/shared';
import { prisma } from '../../lib/prisma.js';
import { conflict, unauthorized } from '../../lib/errors.js';
import { signAccessToken, signRefreshToken, verifyToken } from './tokens.js';

const SALT_ROUNDS = 12;

// const publicUser = (u: { id: string; email: string; role: 'customer' | 'agent' | 'admin' }) => ({
//   id: u.id,
//   email: u.email,
//   role: u.role,
// });

const publicUser = (u: { id: string; name: string; email: string; role: 'customer' | 'agent' | 'admin' }) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});

const issueTokens = (u: { id: string; role: 'customer' | 'agent' | 'admin' }) => ({
  accessToken: signAccessToken(u),
  refreshToken: signRefreshToken(u),
});

// export async function signup({ email, password }: SignupInput) {
//   const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
//   try {
//     // role body se nahi aata: default customer
//     const user = await prisma.user.create({ data: { email, passwordHash } });
//     return { user: publicUser(user), ...issueTokens(user) };
//   } catch (e) {
//     if ((e as { code?: string }).code === 'P2002') throw conflict('Email already registered');
//     throw e;
//   }
// }

export async function signup({ name, email, password }: SignupInput) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    // role body se nahi aata: default customer
    const user = await prisma.user.create({ data: { name, email, passwordHash } });
    return { user: publicUser(user), ...issueTokens(user) };
  } catch (e) {
    if ((e as { code?: string }).code === 'P2002') throw conflict('Email already registered');
    throw e;
  }
}

export async function login({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  // Email galat ho ya password, message same: attacker ko pata na chale ki email exist karta hai
  if (!user || !ok) throw unauthorized('Invalid email or password');
  return { user: publicUser(user), ...issueTokens(user) };
}

export async function refresh(refreshToken: string) {
  const payload = verifyToken(refreshToken, 'refresh');
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw unauthorized('User no longer exists');
  return issueTokens(user); // DB se fresh role, isliye role change yahan pakad mein aata hai
}

export async function me(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw unauthorized('User no longer exists');
  return publicUser(user);
}