import { redis } from './redis.js';

import { cacheKeys } from '@helpdesk/shared';

// export const ticketKey = cacheKeys.ticket;

const CACHE_TIMEOUT_MS = 300;

// Redis down ho toh API hang na kare: timeout ke baad DB se kaam chalao
function withTimeout<T>(p: Promise<T>): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('cache timeout')), CACHE_TIMEOUT_MS)),
  ]);
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await withTimeout(redis.get(key));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // cache fail = miss, request fail nahi hogi
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number) {
  try {
    await withTimeout(redis.set(key, JSON.stringify(value), 'EX', ttlSeconds));
  } catch {
    /* cache optional hai */
  }
}

export async function cacheDel(key: string) {
  try {
    await withTimeout(redis.del(key));
  } catch {
    /* TTL se expire ho jayega */
  }
}

// export const ticketKey = (id: string) => `ticket:${id}`;
export const ticketKey = cacheKeys.ticket;


// KB badalte hi version badhta hai: purani search cache keys apne aap miss ho jaati hain
export async function kbVersion(): Promise<string> {
  try {
    return (await withTimeout(redis.get(cacheKeys.kbVersion))) ?? '0';
  } catch {
    return '0';
  }
}

export async function bumpKbVersion() {
  try {
    await withTimeout(redis.incr(cacheKeys.kbVersion));
  } catch {
    /* cache TTL se expire ho jayega */
  }
}