import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { validateBody, validateParams } from '../middleware/validate.js';

const router = Router();

const keyParamSchema = z.object({
  key: z.string().trim().min(1).max(64).regex(/^[a-zA-Z0-9_-]+$/),
});

const slugParamSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/),
});

const updateComponentSchema = z.object({
  data: z.record(z.string(), z.any()),
});

const serviceSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(200),
  icon: z.string().trim().min(1).max(64).default('faBriefcase'),
  intro: z.string().max(2000).default(''),
  note: z.string().max(2000).default(''),
  keywords: z.array(z.string().trim().min(1).max(80)).default([]),
  items: z.array(z.string().trim().min(1).max(1000)).min(1),
  imageSlot: z.string().max(300).default(''),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

const updateServiceSchema = serviceSchema.partial().omit({ slug: true });

const postSchema = z.object({
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(240),
  category: z.string().trim().min(1).max(100),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.'),
  body: z.array(z.any()).min(1),
  imageSlot: z.string().max(300).default(''),
});

const updatePostSchema = postSchema.partial().omit({ slug: true });

function parseJson(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapComponent(row) {
  return {
    key: row.key,
    label: row.label,
    category: row.category,
    description: row.description,
    data: parseJson(row.data, {}),
    updatedAt: row.updated_at,
  };
}

function mapService(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    icon: row.icon,
    intro: row.intro || undefined,
    note: row.note || undefined,
    keywords: parseJson(row.keywords, []),
    items: parseJson(row.items, []),
    imageSlot: row.image_slot || undefined,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

function mapPost(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    date: row.date,
    body: parseJson(row.body, []),
    imageSlot: row.image_slot || undefined,
    updatedAt: row.updated_at,
  };
}

/**
 * GET /api/content
 * Public bootstrap endpoint returning all components, services, and posts for the frontend.
 */
router.get('/content', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  const componentRows = db.prepare('SELECT * FROM components ORDER BY category, key').all();
  const serviceRows = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  const postRows = db.prepare('SELECT * FROM posts ORDER BY date DESC, id DESC').all();

  const components = {};
  for (const row of componentRows) {
    components[row.key] = parseJson(row.data, {});
  }

  return res.json({
    ok: true,
    data: {
      components,
      services: serviceRows.map(mapService),
      posts: postRows.map(mapPost),
    },
  });
});

// ---------- Component endpoints ----------

router.get('/components', (_req, res) => {
  const rows = db.prepare('SELECT * FROM components ORDER BY category, key').all();
  return res.json({ ok: true, data: rows.map(mapComponent) });
});

router.get('/components/:key', validateParams(keyParamSchema), (req, res) => {
  const row = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
  if (!row) {
    return res.status(404).json({
      ok: false,
      error: { code: 'COMPONENT_NOT_FOUND', message: `Component "${req.params.key}" not found.` },
    });
  }
  return res.json({ ok: true, data: mapComponent(row) });
});

router.put(
  '/components/:key',
  requireAuth,
  writeLimiter,
  validateParams(keyParamSchema),
  validateBody(updateComponentSchema),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: { code: 'COMPONENT_NOT_FOUND', message: `Component "${req.params.key}" not found.` },
      });
    }

    db.prepare(
      "UPDATE components SET data = ?, updated_by = ?, updated_at = datetime('now') WHERE key = ?",
    ).run(JSON.stringify(req.body.data), req.user.id, req.params.key);

    const updated = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
    return res.json({ ok: true, data: mapComponent(updated) });
  },
);

router.patch(
  '/components/:key',
  requireAuth,
  writeLimiter,
  validateParams(keyParamSchema),
  validateBody(updateComponentSchema),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: { code: 'COMPONENT_NOT_FOUND', message: `Component "${req.params.key}" not found.` },
      });
    }

    const merged = { ...parseJson(existing.data, {}), ...req.body.data };
    db.prepare(
      "UPDATE components SET data = ?, updated_by = ?, updated_at = datetime('now') WHERE key = ?",
    ).run(JSON.stringify(merged), req.user.id, req.params.key);

    const updated = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
    return res.json({ ok: true, data: mapComponent(updated) });
  },
);

router.post(
  '/components/:key/reset',
  requireAuth,
  writeLimiter,
  validateParams(keyParamSchema),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: { code: 'COMPONENT_NOT_FOUND', message: `Component "${req.params.key}" not found.` },
      });
    }

    db.prepare(
      "UPDATE components SET data = default_data, updated_by = ?, updated_at = datetime('now') WHERE key = ?",
    ).run(req.user.id, req.params.key);

    const updated = db.prepare('SELECT * FROM components WHERE key = ?').get(req.params.key);
    return res.json({ ok: true, data: mapComponent(updated) });
  },
);

// ---------- Services CRUD ----------

router.get('/services', (_req, res) => {
  const rows = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  return res.json({ ok: true, data: rows.map(mapService) });
});

router.get('/services/:slug', validateParams(slugParamSchema), (req, res) => {
  const row = db.prepare('SELECT * FROM services WHERE slug = ?').get(req.params.slug);
  if (!row) {
    return res.status(404).json({
      ok: false,
      error: { code: 'SERVICE_NOT_FOUND', message: 'Service not found.' },
    });
  }
  return res.json({ ok: true, data: mapService(row) });
});

router.post('/services', requireAuth, writeLimiter, validateBody(serviceSchema), (req, res) => {
  const exists = db.prepare('SELECT id FROM services WHERE slug = ?').get(req.body.slug);
  if (exists) {
    return res.status(409).json({
      ok: false,
      error: { code: 'DUPLICATE_SLUG', message: 'A service with this slug already exists.' },
    });
  }

  db.prepare(`
    INSERT INTO services (slug, title, icon, intro, note, keywords, items, image_slot, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    req.body.slug,
    req.body.title,
    req.body.icon,
    req.body.intro,
    req.body.note,
    JSON.stringify(req.body.keywords),
    JSON.stringify(req.body.items),
    req.body.imageSlot,
    req.body.sortOrder,
  );

  const created = db.prepare('SELECT * FROM services WHERE slug = ?').get(req.body.slug);
  return res.status(201).json({ ok: true, data: mapService(created) });
});

router.put(
  '/services/:slug',
  requireAuth,
  writeLimiter,
  validateParams(slugParamSchema),
  validateBody(updateServiceSchema),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM services WHERE slug = ?').get(req.params.slug);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: { code: 'SERVICE_NOT_FOUND', message: 'Service not found.' },
      });
    }

    const cur = mapService(existing);
    db.prepare(`
      UPDATE services
      SET title = ?, icon = ?, intro = ?, note = ?, keywords = ?, items = ?, image_slot = ?, sort_order = ?, updated_at = datetime('now')
      WHERE slug = ?
    `).run(
      req.body.title ?? cur.title,
      req.body.icon ?? cur.icon,
      req.body.intro ?? cur.intro ?? '',
      req.body.note ?? cur.note ?? '',
      JSON.stringify(req.body.keywords ?? cur.keywords),
      JSON.stringify(req.body.items ?? cur.items),
      req.body.imageSlot ?? cur.imageSlot ?? '',
      req.body.sortOrder ?? cur.sortOrder,
      req.params.slug,
    );

    const updated = db.prepare('SELECT * FROM services WHERE slug = ?').get(req.params.slug);
    return res.json({ ok: true, data: mapService(updated) });
  },
);

router.delete(
  '/services/:slug',
  requireAuth,
  writeLimiter,
  validateParams(slugParamSchema),
  (req, res) => {
    const info = db.prepare('DELETE FROM services WHERE slug = ?').run(req.params.slug);
    if (info.changes === 0) {
      return res.status(404).json({
        ok: false,
        error: { code: 'SERVICE_NOT_FOUND', message: 'Service not found.' },
      });
    }
    return res.json({ ok: true, data: { deleted: true, slug: req.params.slug } });
  },
);

// ---------- Blog Posts CRUD ----------

router.get('/posts', (_req, res) => {
  const rows = db.prepare('SELECT * FROM posts ORDER BY date DESC, id DESC').all();
  return res.json({ ok: true, data: rows.map(mapPost) });
});

router.get('/posts/:slug', validateParams(slugParamSchema), (req, res) => {
  const row = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.params.slug);
  if (!row) {
    return res.status(404).json({
      ok: false,
      error: { code: 'POST_NOT_FOUND', message: 'Post not found.' },
    });
  }
  return res.json({ ok: true, data: mapPost(row) });
});

router.post('/posts', requireAuth, writeLimiter, validateBody(postSchema), (req, res) => {
  const exists = db.prepare('SELECT id FROM posts WHERE slug = ?').get(req.body.slug);
  if (exists) {
    return res.status(409).json({
      ok: false,
      error: { code: 'DUPLICATE_SLUG', message: 'A post with this slug already exists.' },
    });
  }

  db.prepare(`
    INSERT INTO posts (slug, title, category, date, body, image_slot)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    req.body.slug,
    req.body.title,
    req.body.category,
    req.body.date,
    JSON.stringify(req.body.body),
    req.body.imageSlot,
  );

  const created = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.body.slug);
  return res.status(201).json({ ok: true, data: mapPost(created) });
});

router.put(
  '/posts/:slug',
  requireAuth,
  writeLimiter,
  validateParams(slugParamSchema),
  validateBody(updatePostSchema),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.params.slug);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: { code: 'POST_NOT_FOUND', message: 'Post not found.' },
      });
    }

    const cur = mapPost(existing);
    db.prepare(`
      UPDATE posts
      SET title = ?, category = ?, date = ?, body = ?, image_slot = ?, updated_at = datetime('now')
      WHERE slug = ?
    `).run(
      req.body.title ?? cur.title,
      req.body.category ?? cur.category,
      req.body.date ?? cur.date,
      JSON.stringify(req.body.body ?? cur.body),
      req.body.imageSlot ?? cur.imageSlot ?? '',
      req.params.slug,
    );

    const updated = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.params.slug);
    return res.json({ ok: true, data: mapPost(updated) });
  },
);

router.delete(
  '/posts/:slug',
  requireAuth,
  writeLimiter,
  validateParams(slugParamSchema),
  (req, res) => {
    const info = db.prepare('DELETE FROM posts WHERE slug = ?').run(req.params.slug);
    if (info.changes === 0) {
      return res.status(404).json({
        ok: false,
        error: { code: 'POST_NOT_FOUND', message: 'Post not found.' },
      });
    }
    return res.json({ ok: true, data: { deleted: true, slug: req.params.slug } });
  },
);

export default router;
