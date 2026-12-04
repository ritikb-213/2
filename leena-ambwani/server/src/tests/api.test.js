import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import jwt from 'jsonwebtoken';

const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'laa-cms-test-'));
process.env.DB_PATH = path.join(tmpDir, 'test-cms.db');
process.env.UPLOAD_DIR = path.join(tmpDir, 'uploads');
process.env.JWT_SECRET = 'test-secret-key-at-least-32-characters-long';
process.env.ADMIN_EMAIL = 'admin@leenaambwani.com';
process.env.ADMIN_PASSWORD = 'ChangeMeNow!123';

const { ensureSeeded } = await import('../db/seed.js');
const { createApp } = await import('../app.js');

await ensureSeeded();
const app = createApp();
const server = await new Promise((resolve) => {
  const s = app.listen(0, '127.0.0.1', () => resolve(s));
});
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

// Valid 1x1 transparent PNG binary for upload tests
const VALID_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082',
  'hex',
);

let authCookie = '';

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
});

test('health and unauthenticated stealth session checks', async () => {
  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);

  const session = await fetch(`${baseUrl}/api/auth/session`);
  assert.equal(session.status, 200);
  const sessionBody = await session.json();
  assert.equal(sessionBody.data.authenticated, false);
  assert.equal(sessionBody.data.user, null);

  const me = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(me.status, 401);

  const unauthUpdate = await fetch(`${baseUrl}/api/components/hero`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: { line1: 'Hack' } }),
  });
  assert.equal(unauthUpdate.status, 401);
});

test('admin login sets HttpOnly cookie and unlocks protected session', async () => {
  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@leenaambwani.com', password: 'wrong-password' }),
  });
  assert.equal(badLogin.status, 401);

  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@leenaambwani.com', password: 'ChangeMeNow!123' }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.data.user.email, 'admin@leenaambwani.com');

  const setCookie = res.headers.get('set-cookie') || '';
  assert.match(setCookie, /laa_admin_token=/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /Max-Age=604800/i);
  authCookie = setCookie.split(';')[0];

  const session = await fetch(`${baseUrl}/api/auth/session`, {
    headers: { Cookie: authCookie },
  });
  const sessionBody = await session.json();
  assert.equal(sessionBody.data.authenticated, true);
  assert.equal(sessionBody.data.user.email, 'admin@leenaambwani.com');

  const rememberedRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@leenaambwani.com',
      password: 'ChangeMeNow!123',
      rememberMe: true,
    }),
  });
  assert.equal(rememberedRes.status, 200);
  const rememberedCookie = rememberedRes.headers.get('set-cookie') || '';
  assert.match(rememberedCookie, /Max-Age=2592000/i);
  const rememberedToken = rememberedCookie.match(/laa_admin_token=([^;]+)/)?.[1];
  const rememberedClaims = jwt.decode(rememberedToken);
  assert.equal(rememberedClaims.exp - rememberedClaims.iat, 30 * 24 * 60 * 60);
});

test('creating an admin account requires valid existing admin credentials', async () => {
  const account = {
    adminEmail: 'admin@leenaambwani.com',
    adminPassword: 'ChangeMeNow!123',
    name: 'Secondary Admin',
    email: 'secondary-admin@example.com',
    password: 'NewAdminPass123',
    confirmPassword: 'NewAdminPass123',
  };

  const denied = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...account, adminPassword: 'wrong-password' }),
  });
  assert.equal(denied.status, 401);

  const mismatch = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...account, confirmPassword: 'DifferentPassword123' }),
  });
  assert.equal(mismatch.status, 400);

  const created = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(account),
  });
  assert.equal(created.status, 201);
  const createdBody = await created.json();
  assert.equal(createdBody.data.user.email, account.email);
  assert.equal(createdBody.data.user.role, 'admin');

  const duplicate = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(account),
  });
  assert.equal(duplicate.status, 409);

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: account.email, password: account.password }),
  });
  assert.equal(login.status, 200);
});

test('component content CRUD and reset persist in SQLite', async () => {
  const patchRes = await fetch(`${baseUrl}/api/components/hero`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: authCookie },
    body: JSON.stringify({ data: { line1: 'Updated Hero Line' } }),
  });
  assert.equal(patchRes.status, 200);
  const patched = await patchRes.json();
  assert.equal(patched.data.data.line1, 'Updated Hero Line');

  const publicContent = await fetch(`${baseUrl}/api/content`);
  const contentBody = await publicContent.json();
  assert.equal(contentBody.data.components.hero.line1, 'Updated Hero Line');

  const resetRes = await fetch(`${baseUrl}/api/components/hero/reset`, {
    method: 'POST',
    headers: { Cookie: authCookie },
  });
  assert.equal(resetRes.status, 200);
  const resetBody = await resetRes.json();
  assert.equal(resetBody.data.data.line1, 'Welcome to');
});

test('media upload rejects spoofed payload and supports upload, replace, delete', async () => {
  const badForm = new FormData();
  badForm.append('image', new Blob(['not-an-image'], { type: 'image/png' }), 'fake.png');
  const badRes = await fetch(`${baseUrl}/api/media/upload`, {
    method: 'POST',
    headers: { Cookie: authCookie },
    body: badForm,
  });
  assert.equal(badRes.status, 400);
  const badJson = await badRes.json();
  assert.equal(badJson.error.code, 'INVALID_IMAGE_SIGNATURE');

  const uploadForm = new FormData();
  uploadForm.append('image', new Blob([VALID_PNG], { type: 'image/png' }), 'sample.png');
  uploadForm.append('alt', 'Sample image');
  uploadForm.append('componentKey', 'hero');
  uploadForm.append('slotKey', 'capsuleImage');

  const upRes = await fetch(`${baseUrl}/api/media/upload`, {
    method: 'POST',
    headers: { Cookie: authCookie },
    body: uploadForm,
  });
  assert.equal(upRes.status, 201);
  const upBody = await upRes.json();
  assert.match(upBody.data.url, /^\/uploads\/.+\.png$/);

  const staticRes = await fetch(`${baseUrl}${upBody.data.url}`);
  assert.equal(staticRes.status, 200);

  const replaceForm = new FormData();
  replaceForm.append('image', new Blob([VALID_PNG], { type: 'image/png' }), 'replaced.png');
  replaceForm.append('alt', 'Replaced alt');
  const repRes = await fetch(`${baseUrl}/api/media/${upBody.data.id}`, {
    method: 'PUT',
    headers: { Cookie: authCookie },
    body: replaceForm,
  });
  assert.equal(repRes.status, 200);
  const repBody = await repRes.json();
  assert.equal(repBody.data.alt, 'Replaced alt');

  const delRes = await fetch(`${baseUrl}/api/media/${upBody.data.id}`, {
    method: 'DELETE',
    headers: { Cookie: authCookie },
  });
  assert.equal(delRes.status, 200);
});

test('logout clears authentication session', async () => {
  const outRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: authCookie },
  });
  assert.equal(outRes.status, 200);
  const setCookie = outRes.headers.get('set-cookie') || '';
  assert.match(setCookie, /laa_admin_token=;/);
});

test('forgot-password and reset-password issue single-use token and update login password', async () => {
  let captured = '';
  const origLog = console.log;
  console.log = (...args) => {
    captured += args.join(' ');
  };

  try {
    const unknownRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@example.com' }),
    });
    assert.equal(unknownRes.status, 200);

    const reqRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@leenaambwani.com' }),
    });
    assert.equal(reqRes.status, 200);
  } finally {
    console.log = origLog;
  }

  const match = captured.match(/resetToken=([a-f0-9]+)/);
  assert.ok(match, 'Expected dev console resetToken link');
  const token = match[1];

  const badReset = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: '0'.repeat(64), newPassword: 'NewPassword123' }),
  });
  assert.equal(badReset.status, 400);

  const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword: 'NewPassword123' }),
  });
  assert.equal(resetRes.status, 200);

  // Token cannot be reused
  const reuseRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword: 'AnotherPassword123' }),
  });
  assert.equal(reuseRes.status, 400);

  // Login works with new password
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@leenaambwani.com', password: 'NewPassword123' }),
  });
  assert.equal(loginRes.status, 200);
});

test('POST /api/assistant/chat returns structured CS & finance guidance with disclaimer', async () => {
  // Rejects empty message
  const emptyRes = await fetch(`${baseUrl}/api/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '   ' }),
  });
  assert.equal(emptyRes.status, 400);

  // Answers corporate/CS/finance questions cleanly
  const csRes = await fetch(`${baseUrl}/api/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What is the difference between Pvt Ltd vs LLP and board meeting steps?' }),
  });
  assert.equal(csRes.status, 200);
  const csJson = await csRes.json();
  assert.equal(csJson.ok, true);
  assert.match(csJson.data.text, /educational and informational purposes/i);
  assert.ok(Array.isArray(csJson.data.links));
  assert.ok(csJson.data.links.length > 0);
});

test('Vercel serverless handler routes nested APIs and uploads through one function', async () => {
  const { default: vercelHandler } = await import('../../../api/index.js');
  const http = await import('node:http');
  const srv = http.createServer((req, res) => vercelHandler(req, res));
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const port = srv.address().port;

  try {
    const healthRes = await fetch(`http://127.0.0.1:${port}/api?__api_path=health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);

    const sessionRes = await fetch(`http://127.0.0.1:${port}/api?__api_path=auth/session`);
    assert.equal(sessionRes.status, 200);
    const sessionJson = await sessionRes.json();
    assert.equal(sessionJson.data.authenticated, false);

    const missingUpload = await fetch(
      `http://127.0.0.1:${port}/api?__api_path=uploads/does-not-exist.png`,
    );
    assert.equal(missingUpload.status, 404);
  } finally {
    await new Promise((resolve) => srv.close(resolve));
  }
});
