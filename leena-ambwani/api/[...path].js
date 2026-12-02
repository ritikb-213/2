import { ensureSeeded } from '../server/src/db/seed.js';
import { createApp } from '../server/src/app.js';

let seedPromise = null;
const app = createApp();

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (!seedPromise) {
    seedPromise = ensureSeeded().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;

  if (req.url && req.url.startsWith('/api/uploads/')) {
    req.url = req.url.replace(/^\/api\/uploads/, '/uploads');
  }

  return app(req, res);
}
