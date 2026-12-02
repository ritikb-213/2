import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found.`,
    },
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        ok: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: `Image exceeds the maximum allowed size of ${Math.round(env.maxUploadBytes / (1024 * 1024))}MB.`,
        },
      });
    }
    return res.status(400).json({
      ok: false,
      error: {
        code: err.code || 'UPLOAD_ERROR',
        message: err.message || 'Invalid file upload.',
      },
    });
  }

  const status = err.statusCode || err.status || 500;
  const code = err.code || (status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
  const message =
    status === 500 && env.isProd
      ? 'An unexpected server error occurred.'
      : err.message || 'An unexpected error occurred.';

  if (status >= 500) {
    console.error('[CMS Error]', err);
  }

  return res.status(status).json({
    ok: false,
    error: { code, message },
  });
}
