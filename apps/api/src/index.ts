// import express from 'express';
// import { RoleSchema } from '@helpdesk/shared';

// const app = express();
// app.get('/api/v1/health', (_req, res) => {
//   res.json({ ok: true, roles: RoleSchema.options });
// });

// const port = Number(process.env.PORT) || 4000;
// app.listen(port, () => console.log(`API on :${port}`));


import express from 'express';
import { redis } from './lib/redis.js';

const app = express();

app.get('/api/v1/health', async (_req, res) => {
  const checks = { redis: false, db: true }; // db abhi placeholder
  try {
    checks.redis = (await redis.ping()) === 'PONG';
  } catch {
    checks.redis = false;
  }
  // TODO: Prisma banne ke baad: await prisma.$queryRaw`SELECT 1` se checks.db set karo

  const ok = checks.redis && checks.db;
  res.status(ok ? 200 : 503).json({ ok, ...checks });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`API on :${port}`));