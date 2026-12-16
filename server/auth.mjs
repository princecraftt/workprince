import crypto from 'node:crypto';
import { db } from './db.mjs';

const COOKIE_NAME = 'wp_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function seedAdmin({ username, password, name }) {
  const normalized = String(username || '').trim().toLowerCase();
  const target = db.prepare('SELECT id FROM admins WHERE email = ?').get(normalized);
  if (target) return;

  // Migrate legacy default admin@workprince.com row if present
  const legacy = db.prepare('SELECT id FROM admins WHERE email = ?').get('admin@workprince.com');
  if (legacy && password) {
    db.prepare('UPDATE admins SET email = ?, name = ?, password_hash = ? WHERE id = ?').run(
      normalized,
      name || 'Prince',
      hashPassword(password),
      legacy.id,
    );
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(legacy.id);
    return;
  }

  db.prepare('INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)').run(
    normalized,
    name || 'Admin',
    hashPassword(password),
  );
}

function hashToken(token, secret) {
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

export function createSession(adminId, secret) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken, secret);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare('INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    adminId,
    expiresAt,
  );
  return { rawToken, expiresAt };
}

export function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

export function getAuthenticatedAdmin(req, secret) {
  const cookies = parseCookies(req);
  const rawToken = cookies[COOKIE_NAME];
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken, secret);
  const row = db
    .prepare(
      `SELECT s.token_hash, s.expires_at, a.id, a.email, a.name
       FROM sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ?`,
    )
    .get(tokenHash);

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }

  return { id: row.id, email: row.email, name: row.name, tokenHash };
}

export function deleteSession(req, secret) {
  const cookies = parseCookies(req);
  const rawToken = cookies[COOKIE_NAME];
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken, secret);
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function buildSessionCookie(rawToken, maxAgeSec) {
  return `${COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
