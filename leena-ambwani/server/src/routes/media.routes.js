import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { validateParams } from '../middleware/validate.js';
import { detectImageType } from '../utils/fileSignature.js';

const router = Router();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const metadataSchema = z.object({
  alt: z.string().trim().max(300).optional(),
  componentKey: z.string().trim().max(64).optional(),
  slotKey: z.string().trim().max(120).optional(),
});

function formatMedia(row) {
  return {
    id: row.id,
    filename: row.filename,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    url: row.url,
    fullUrl: `${env.publicBaseUrl}${row.url}`,
    alt: row.alt,
    componentKey: row.component_key,
    slotKey: row.slot_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function removeStoredFile(filename) {
  const safeName = path.basename(filename);
  const fullPath = path.join(env.uploadDir, safeName);
  try {
    await fs.unlink(fullPath);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

/**
 * GET /api/media
 * Lists all uploaded images (admin-only).
 */
router.get('/', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM media ORDER BY id DESC').all();
  return res.json({ ok: true, data: rows.map(formatMedia) });
});

/**
 * POST /api/media/upload
 * Uploads and validates a new image, storing it safely on disk.
 */
router.post('/upload', requireAuth, writeLimiter, uploadSingleImage, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        error: { code: 'FILE_REQUIRED', message: 'Please attach an image file under the "image" field.' },
      });
    }

    const detected = detectImageType(req.file.buffer);
    if (!detected) {
      return res.status(400).json({
        ok: false,
        error: {
          code: 'INVALID_IMAGE_SIGNATURE',
          message: 'File content is not a valid JPEG, PNG, WebP, GIF, or AVIF image.',
        },
      });
    }

    const meta = metadataSchema.safeParse(req.body || {});
    if (!meta.success) {
      return res.status(400).json({
        ok: false,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid image metadata.' },
      });
    }

    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.join(env.uploadDir, filename);
    await fs.writeFile(targetPath, req.file.buffer);

    const url = `/uploads/${filename}`;
    const result = db
      .prepare(`
        INSERT INTO media (filename, original_name, mime_type, size_bytes, url, alt, component_key, slot_key, uploaded_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        filename,
        req.file.originalname.slice(0, 200),
        detected.mime,
        req.file.size,
        url,
        meta.data.alt || '',
        meta.data.componentKey || '',
        meta.data.slotKey || '',
        req.user.id,
      );

    const row = db.prepare('SELECT * FROM media WHERE id = ?').get(Number(result.lastInsertRowid));
    return res.status(201).json({ ok: true, data: formatMedia(row) });
  } catch (err) {
    return next(err);
  }
});

/**
 * PUT /api/media/:id
 * Replaces an uploaded image file and/or updates its metadata.
 */
router.put(
  '/:id',
  requireAuth,
  writeLimiter,
  validateParams(idParamSchema),
  uploadSingleImage,
  async (req, res, next) => {
    try {
      const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
      if (!existing) {
        return res.status(404).json({
          ok: false,
          error: { code: 'MEDIA_NOT_FOUND', message: 'Media item not found.' },
        });
      }

      const meta = metadataSchema.safeParse(req.body || {});
      if (!meta.success) {
        return res.status(400).json({
          ok: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid image metadata.' },
        });
      }

      let nextFilename = existing.filename;
      let nextOriginalName = existing.original_name;
      let nextMime = existing.mime_type;
      let nextSize = existing.size_bytes;
      let nextUrl = existing.url;

      if (req.file) {
        const detected = detectImageType(req.file.buffer);
        if (!detected) {
          return res.status(400).json({
            ok: false,
            error: {
              code: 'INVALID_IMAGE_SIGNATURE',
              message: 'Replacement file content is not a valid image.',
            },
          });
        }

        nextFilename = `${crypto.randomUUID()}.${detected.ext}`;
        await fs.writeFile(path.join(env.uploadDir, nextFilename), req.file.buffer);
        await removeStoredFile(existing.filename);
        nextOriginalName = req.file.originalname.slice(0, 200);
        nextMime = detected.mime;
        nextSize = req.file.size;
        nextUrl = `/uploads/${nextFilename}`;
      }

      db.prepare(`
        UPDATE media
        SET filename = ?, original_name = ?, mime_type = ?, size_bytes = ?, url = ?,
            alt = ?, component_key = ?, slot_key = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(
        nextFilename,
        nextOriginalName,
        nextMime,
        nextSize,
        nextUrl,
        meta.data.alt ?? existing.alt,
        meta.data.componentKey ?? existing.component_key,
        meta.data.slotKey ?? existing.slot_key,
        req.params.id,
      );

      const updated = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
      return res.json({ ok: true, data: formatMedia(updated) });
    } catch (err) {
      return next(err);
    }
  },
);

/**
 * DELETE /api/media/:id
 * Deletes an uploaded image from disk and database.
 */
router.delete('/:id', requireAuth, writeLimiter, validateParams(idParamSchema), async (req, res, next) => {
  try {
    const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: { code: 'MEDIA_NOT_FOUND', message: 'Media item not found.' },
      });
    }

    await removeStoredFile(existing.filename);
    db.prepare('DELETE FROM media WHERE id = ?').run(req.params.id);

    return res.json({ ok: true, data: { deleted: true, id: req.params.id } });
  } catch (err) {
    return next(err);
  }
});

export default router;
