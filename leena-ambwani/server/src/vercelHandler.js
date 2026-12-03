import { ensureSeeded } from './db/seed.js';
import { createApp } from './app.js';

let seedPromise = null;
const app = createApp();

export default async function handler(req, res) {
  if (!seedPromise) {
    seedPromise = ensureSeeded().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;

  const requestUrl = new URL(req.url || '/', 'http://localhost');
  const apiPath = requestUrl.searchParams.get('__api_path');
  if (apiPath !== null) {
    requestUrl.searchParams.delete('__api_path');
    req.url = `/api/${apiPath}${requestUrl.search}`;
  }

  if (req.url && req.url.startsWith('/api/uploads/')) {
    req.url = req.url.replace(/^\/api\/uploads/, '/uploads');
  }

  return app(req, res);
}
