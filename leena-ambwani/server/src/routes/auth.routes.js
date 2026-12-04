import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { db } from '../db/database.js';
import { env } from '../config/env.js';
import { getCookieOptions, requireAuth, signAuthToken } from '../middleware/auth.js';
import { authLimiter, writeLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  password: z.string().min(1, 'Password is required.').max(128),
  rememberMe: z.boolean().default(false),
});

const passwordRules = z
  .string()
  .min(10, 'Password must be at least 10 characters.')
  .max(128)
  .regex(/[A-Z]/, 'Password must include an uppercase letter.')
  .regex(/[a-z]/, 'Password must include a lowercase letter.')
  .regex(/[0-9]/, 'Password must include a number.');

const createAdminSchema = z
  .object({
    adminEmail: z.string().trim().email('Valid admin email is required.').toLowerCase(),
    adminPassword: z.string().min(1, 'Admin password is required.').max(128),
    name: z.string().trim().min(1, 'Name is required.').max(100),
    email: z.string().trim().email('Valid email is required.').toLowerCase(),
    password: passwordRules,
    confirmPassword: z.string().min(1, 'Please confirm the new password.').max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.').max(128),
  newPassword: passwordRules,
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(32, 'Invalid reset token.').max(256),
  newPassword: passwordRules,
});

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * POST /api/auth/login
 * Authenticates admin credentials and sets an HttpOnly JWT cookie.
 */
router.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;
    const user = db
      .prepare('SELECT id, email, name, role, password_hash FROM users WHERE email = ?')
      .get(email);

    // Always run bcrypt compare against a dummy hash if user missing to resist timing probes.
    const dummyHash = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6v7bX6A4bQ2pK6cD9H0dX9L8N6E1vG6';
    const valid = await bcrypt.compare(password, user?.password_hash || dummyHash);

    if (!user || !valid) {
      return res.status(401).json({
        ok: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
      });
    }

    const token = signAuthToken(user, rememberMe);
    res.cookie(env.cookieName, token, getCookieOptions(rememberMe));

    return res.json({
      ok: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/register
 * Creates an admin account only after verifying an existing admin's credentials.
 */
router.post('/register', authLimiter, validateBody(createAdminSchema), async (req, res, next) => {
  try {
    const { adminEmail, adminPassword, name, email, password } = req.body;
    const admin = db
      .prepare('SELECT password_hash, role FROM users WHERE email = ?')
      .get(adminEmail);

    const dummyHash = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6v7bX6A4bQ2pK6cD9H0dX9L8N6E1vG6';
    const validAdminPassword = await bcrypt.compare(adminPassword, admin?.password_hash || dummyHash);
    if (!admin || admin.role !== 'admin' || !validAdminPassword) {
      return res.status(401).json({
        ok: false,
        error: { code: 'INVALID_ADMIN_CREDENTIALS', message: 'Existing admin credentials are invalid.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .prepare(`
        INSERT INTO users (email, name, password_hash, role)
        VALUES (?, ?, ?, 'admin')
        ON CONFLICT(email) DO NOTHING
      `)
      .run(email, name, passwordHash);

    if (result.changes === 0) {
      return res.status(409).json({
        ok: false,
        error: { code: 'EMAIL_IN_USE', message: 'An account with this email already exists.' },
      });
    }

    return res.status(201).json({
      ok: true,
      data: {
        user: { id: Number(result.lastInsertRowid), email, name, role: 'admin' },
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/logout
 * Clears the HttpOnly authentication cookie.
 */
router.post('/logout', (_req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    path: '/',
  });
  return res.json({ ok: true, data: { loggedOut: true } });
});

/**
 * GET /api/auth/session
 * Quietly checks whether a valid HttpOnly session cookie exists without emitting 401 noise on public pages.
 */
router.get('/session', (req, res) => {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) return res.json({ ok: true, data: { authenticated: false, user: null } });

    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const user = db
      .prepare('SELECT id, email, name, role, created_at FROM users WHERE id = ?')
      .get(Number(payload.sub));

    if (!user) return res.json({ ok: true, data: { authenticated: false, user: null } });
    return res.json({ ok: true, data: { authenticated: true, user } });
  } catch {
    return res.json({ ok: true, data: { authenticated: false, user: null } });
  }
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated admin profile (401 if unauthenticated).
 */
router.get('/me', requireAuth, (req, res) => {
  return res.json({ ok: true, data: { user: req.user } });
});

/**
 * PUT /api/auth/password
 * Changes the authenticated admin's password.
 */
router.put('/password', requireAuth, writeLimiter, validateBody(changePasswordSchema), async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const record = db
      .prepare('SELECT id, password_hash FROM users WHERE id = ?')
      .get(req.user.id);

    const valid = await bcrypt.compare(currentPassword, record.password_hash);
    if (!valid) {
      return res.status(400).json({
        ok: false,
        error: { code: 'WRONG_PASSWORD', message: 'Current password is incorrect.' },
      });
    }

    const nextHash = await bcrypt.hash(newPassword, 12);
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
      nextHash,
      req.user.id,
    );

    return res.json({ ok: true, data: { updated: true } });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/forgot-password
 * Generates a 15-minute single-use reset token and sends reset instructions.
 * Always responds with 200 OK to prevent email enumeration.
 */
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = db.prepare('SELECT id, email, name FROM users WHERE email = ?').get(email);

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashResetToken(rawToken);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      db.prepare("UPDATE password_resets SET used_at = datetime('now') WHERE user_id = ? AND used_at IS NULL").run(
        user.id,
      );
      db.prepare('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)').run(
        user.id,
        tokenHash,
        expiresAt,
      );

      const resetUrl = `${env.frontendUrl}/laa-login?resetToken=${rawToken}`;
      await sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl });
    }

    return res.json({
      ok: true,
      data: {
        message: 'If an account matches that email, password reset instructions have been sent.',
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/reset-password
 * Validates a reset token and updates the user's password.
 */
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const tokenHash = hashResetToken(token);

    const record = db
      .prepare('SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?')
      .get(tokenHash);

    if (!record || record.used_at || new Date(record.expires_at).getTime() <= Date.now()) {
      return res.status(400).json({
        ok: false,
        error: {
          code: 'INVALID_OR_EXPIRED_TOKEN',
          message: 'This reset token is invalid or has expired. Please request a new one.',
        },
      });
    }

    const nextHash = await bcrypt.hash(newPassword, 12);
    db.exec('BEGIN');
    try {
      db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        nextHash,
        record.user_id,
      );
      db.prepare("UPDATE password_resets SET used_at = datetime('now') WHERE id = ?").run(record.id);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return res.json({ ok: true, data: { reset: true } });
  } catch (err) {
    return next(err);
  }
});

export default router;
