// // import express from 'express';
// // import { RoleSchema } from '@helpdesk/shared';

// // const app = express();
// // app.get('/api/v1/health', (_req, res) => {
// //   res.json({ ok: true, roles: RoleSchema.options });
// // });

// // const port = Number(process.env.PORT) || 4000;
// // app.listen(port, () => console.log(`API on :${port}`));


// import express from 'express';
// import { redis } from './lib/redis.js';

// const app = express();

// app.get('/api/v1/health', async (_req, res) => {
//   const checks = { redis: false, db: true }; // db abhi placeholder
//   try {
//     checks.redis = (await redis.ping()) === 'PONG';
//   } catch {
//     checks.redis = false;
//   }
//   // TODO: Prisma banne ke baad: await prisma.$queryRaw`SELECT 1` se checks.db set karo

//   const ok = checks.redis && checks.db;
//   res.status(ok ? 200 : 503).json({ ok, ...checks });
// });

// const port = Number(process.env.PORT) || 4000;
// app.listen(port, () => console.log(`API on :${port}`));

import express from 'express';
import { env } from './config/env.js';
import { redis } from './lib/redis.js';
import { errorHandler } from './middlewares/error-handler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { ticketsRouter } from './modules/tickets/tickets.routes.js';
import { kbRouter } from './modules/kb/kb.routes.js';

const app = express();
app.use(express.json());

app.get('/api/v1/health', async (_req, res) => {
  const checks = { redis: false, db: true };
  try {
    checks.redis = (await redis.ping()) === 'PONG';
  } catch {
    checks.redis = false;
  }
  const ok = checks.redis && checks.db;
  res.status(ok ? 200 : 503).json({ ok, ...checks });
});

app.use('/api/v1/auth', authRouter);

app.use('/api/v1/tickets', ticketsRouter);
app.use('/api/v1/kb', kbRouter);

app.use('/api/v1/tickets', ticketsRouter);   // <-- yeh line

app.listen(env.PORT, () => console.log(`API on :${env.PORT}`));

app.use(errorHandler); // hamesha sabse last mein

// app.use('/api/v1/tickets', ticketsRouter);   // <-- yeh line

// app.listen(env.PORT, () => console.log(`API on :${env.PORT}`));