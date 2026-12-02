import { env } from './config/env.js';
import { ensureSeeded } from './db/seed.js';
import { createApp } from './app.js';

await ensureSeeded();

const app = createApp();
app.listen(env.port, () => {
  console.log(`LAA CMS server listening on http://localhost:${env.port}`);
});
