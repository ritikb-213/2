import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import contentRoutes from './routes/content.routes.js';
import mediaRoutes from './routes/media.routes.js';
import assistantRoutes from './routes/assistant.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers (allowing uploaded images to be embedded by allowed frontends).
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Strict CORS allowlist with credentials for HttpOnly cookies.
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        const err = new Error(`Origin ${origin} is not allowed by CORS.`);
        err.statusCode = 403;
        err.code = 'CORS_FORBIDDEN';
        return callback(err);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Serve uploaded images safely with nosniff + long cache headers.
  app.use(
    '/uploads',
    express.static(env.uploadDir, {
      fallthrough: false,
      maxAge: '7d',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, data: { status: 'healthy', timestamp: new Date().toISOString() } });
  });

  app.get('/api/docs/openapi.yaml', (_req, res, next) => {
    const specPath = path.join(env.serverRoot, 'docs', 'openapi.yaml');
    if (!fs.existsSync(specPath)) return next();
    res.type('text/yaml').sendFile(specPath);
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api', contentRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/assistant', assistantRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
