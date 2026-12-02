import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import { assistantLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { generateAssistantReply } from '../utils/assistantEngine.js';

const router = Router();

const chatSchema = z.object({
  message: z.string().trim().min(1, 'Message is required.').max(1500, 'Message cannot exceed 1500 characters.'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(3000),
      }),
    )
    .max(12)
    .optional(),
});

function loadSiteContext() {
  const componentRows = db
    .prepare("SELECT key, data FROM components WHERE key IN ('siteSettings', 'assistant')")
    .all();

  const components = {};
  for (const row of componentRows) {
    try {
      components[row.key] = JSON.parse(row.data);
    } catch {
      components[row.key] = {};
    }
  }

  const serviceRows = db
    .prepare('SELECT slug, title, items, keywords FROM services ORDER BY sort_order ASC, id ASC')
    .all();

  const services = serviceRows.map((row) => ({
    slug: row.slug,
    title: row.title,
    items: (() => {
      try {
        return JSON.parse(row.items);
      } catch {
        return [];
      }
    })(),
    keywords: (() => {
      try {
        return JSON.parse(row.keywords);
      } catch {
        return [];
      }
    })(),
  }));

  return {
    site: components.siteSettings || {},
    assistantCfg: components.assistant || {},
    services,
  };
}

router.post('/chat', assistantLimiter, validateBody(chatSchema), async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;
    const { site, assistantCfg, services } = loadSiteContext();

    const reply = await generateAssistantReply({
      message,
      history,
      services,
      site,
      assistantCfg,
    });

    return res.json({
      ok: true,
      data: reply,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
