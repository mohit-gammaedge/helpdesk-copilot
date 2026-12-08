import express from 'express';
import { RoleSchema } from '@helpdesk/shared';

const app = express();
app.get('/api/v1/health', (_req, res) => {
  res.json({ ok: true, roles: RoleSchema.options });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`API on :${port}`));
