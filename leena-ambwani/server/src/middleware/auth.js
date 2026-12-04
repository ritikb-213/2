import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { db } from '../db/database.js';

const REMEMBER_ME_SECONDS = 30 * 24 * 60 * 60;
const REMEMBER_ME_MAX_AGE = REMEMBER_ME_SECONDS * 1000;

export function signAuthToken(user, rememberMe = false) {
  return jwt.sign(
    { sub: String(user.id), email: user.email, role: user.role },
    env.jwtSecret,
    { algorithm: 'HS256', expiresIn: rememberMe ? REMEMBER_ME_SECONDS : env.jwtExpiresIn },
  );
}

export function getCookieOptions(rememberMe = false) {
  const sameSite = ['lax', 'strict', 'none'].includes(env.cookieSameSite) ? env.cookieSameSite : 'lax';
  return {
    httpOnly: true,
    sameSite,
    secure: env.isProd || sameSite === 'none',
    path: '/',
    maxAge: rememberMe ? REMEMBER_ME_MAX_AGE : 7 * 24 * 60 * 60 * 1000,
  };
}

/**
 * Protects admin endpoints by validating the HttpOnly JWT cookie
 * (or Bearer token for programmatic API clients) against the database.
 */
export function requireAuth(req, res, next) {
  try {
    let token = req.cookies?.[env.cookieName];
    if (!token) {
      const authHeader = req.headers.authorization || '';
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.slice(7).trim();
      }
    }

    if (!token) {
      return res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required. Please log in.' },
      });
    }

    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const user = db
      .prepare('SELECT id, email, name, role, created_at FROM users WHERE id = ?')
      .get(Number(payload.sub));

    if (!user) {
      return res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Session is no longer valid.' },
      });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({
      ok: false,
      error: { code: 'INVALID_TOKEN', message: 'Invalid or expired authentication token.' },
    });
  }
}
