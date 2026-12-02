import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const isVercel = Boolean(process.env.VERCEL);
const isProd = process.env.NODE_ENV === 'production';

const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMeNow!123';

let jwtSecret = process.env.JWT_SECRET || '';
if (!jwtSecret || jwtSecret.length < 32) {
  if (isVercel) {
    // Allow Vercel zero-config deployments to boot while still encouraging an explicit JWT_SECRET.
    console.warn('Warning: JWT_SECRET not set on Vercel; using deterministic derived fallback secret.');
    jwtSecret = crypto
      .createHash('sha256')
      .update(`${process.env.VERCEL_PROJECT_ID || 'laa-vercel'}:${adminPassword}:laa-cms-secret`)
      .digest('hex');
  } else if (!isProd) {
    jwtSecret = 'dev-only-insecure-secret-change-in-production-32chars';
  } else {
    throw new Error('JWT_SECRET must be set and at least 32 characters long.');
  }
}

const toHttpsOrigin = (host) => (host ? `https://${host.replace(/^https?:\/\//, '')}` : '');

const vercelOrigins = [
  toHttpsOrigin(process.env.VERCEL_URL),
  toHttpsOrigin(process.env.VERCEL_BRANCH_URL),
  toHttpsOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
].filter(Boolean);

const configuredOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const defaultVercelBase =
  toHttpsOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) || toHttpsOrigin(process.env.VERCEL_URL);

const defaultDbPath = isVercel
  ? path.join(os.tmpdir(), 'laa-cms', 'cms.db')
  : path.resolve(serverRoot, process.env.DB_PATH || './storage/cms.db');

const defaultUploadDir = isVercel
  ? path.join(os.tmpdir(), 'laa-cms', 'uploads')
  : path.resolve(serverRoot, process.env.UPLOAD_DIR || './storage/uploads');

export const env = {
  isProd,
  isVercel,
  serverRoot,
  port: Number(process.env.PORT) || 5000,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'laa_admin_token',
  cookieSameSite: (process.env.COOKIE_SAMESITE || (isVercel ? 'lax' : isProd ? 'none' : 'lax')).toLowerCase(),
  corsOrigins: Array.from(new Set([...configuredOrigins, ...vercelOrigins])),
  frontendUrl: (process.env.FRONTEND_URL || defaultVercelBase || 'http://localhost:5173').replace(/\/$/, ''),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'no-reply@leenaambwani.com',
  },
  ai: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
    model: process.env.AI_MODEL || 'gpt-4o-mini',
  },
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@leenaambwani.com').toLowerCase(),
  adminPassword,
  adminName: process.env.ADMIN_NAME || 'CS Leena Ambwani',
  dbPath: isVercel && process.env.DB_PATH?.startsWith('/tmp/') ? process.env.DB_PATH : defaultDbPath,
  uploadDir: isVercel && process.env.UPLOAD_DIR?.startsWith('/tmp/') ? process.env.UPLOAD_DIR : defaultUploadDir,
  maxUploadBytes: (Number(process.env.MAX_UPLOAD_MB) || 5) * 1024 * 1024,
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || defaultVercelBase || `http://localhost:${Number(process.env.PORT) || 5000}`).replace(/\/$/, ''),
};
