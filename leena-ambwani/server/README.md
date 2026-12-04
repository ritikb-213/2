# Leena Ambwani & Associates — CMS Backend

Secure Express + SQLite backend providing authentication, structured per-component content editing, service/blog CRUD, and validated image uploads.

## Setup

From the repository root, run `npm install` once, then start the frontend and CMS backend together with:

```bash
npm run dev
```

This starts Vite on port 5173 and the CMS API on port 5000.

To configure the local admin account, copy `.env.example` to `.env` in this directory before starting the server.

For backend-only development:

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

- SQLite database is created automatically at `./storage/cms.db` and seeded on startup with all frontend components, services, blog posts, and the initial admin account from `.env`.
- Default development login (override in `.env`): `admin@leenaambwani.com` / `ChangeMeNow!123`.

## Security Controls

- **JWT in HttpOnly Cookies** (`laa_admin_token`, `SameSite=Lax`, `Secure` in production)
- **Remember Me**: admin logins last 30 days when selected; otherwise the existing 7-day session lifetime applies
- **Admin Account Creation**: creating an account requires valid credentials for an existing admin
- **bcrypt Password Hashing** (cost factor 12) + timing-safe login fallback
- **Rate Limiting**: 15 login attempts / 15m per IP, 300 API reads / 15m, 100 writes / 15m
- **Helmet** security headers & strict **CORS** origin allowlist (`credentials: true`)
- **Zod** schema validation on inputs & URL params
- **Magic-Byte Image Verification** (JPEG, PNG, WebP, GIF, AVIF), UUID filenames, and `LIMIT_FILE_SIZE` enforcement

## API Docs

- OpenAPI 3.0 spec: `server/docs/openapi.yaml` (or `GET /api/docs/openapi.yaml`)
- Postman collection: `server/docs/postman_collection.json`
