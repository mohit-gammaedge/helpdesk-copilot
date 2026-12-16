import { Redis } from 'ioredis';
import { env } from '../config/env.js';

// maxRetriesPerRequest: 1 = Redis down ho toh cache command jaldi fail ho, job latak na jaye
export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1 });
redis.on('error', (e) => console.warn('[redis]', e.message));