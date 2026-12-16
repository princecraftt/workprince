import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { db, ensureInitialContent, seedDefaultMediaIfEmpty, UPLOADS_DIR } from './db.mjs';
import {
  buildSessionCookie,
  clearSessionCookie,
  createSession,
  deleteSession,
  getAuthenticatedAdmin,
  hashPassword,
  seedAdmin,
  verifyPassword,
} from './auth.mjs';
import { DEFAULT_SITE_CONTENT } from './defaultContent.mjs';

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.resolve(SERVER_DIR, '..', '.env');

function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) return;
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const PORT = Number(process.env.PORT || 3001);
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'prince';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Prince';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

if (!ADMIN_PASSWORD) {
  console.warn('[CMS Warning] ADMIN_PASSWORD is not set in .env; existing database admin credentials remain active.');
}
seedAdmin({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD || crypto.randomBytes(16).toString('hex'), name: ADMIN_NAME });
ensureInitialContent(DEFAULT_SITE_CONTENT);
seedDefaultMediaIfEmpty();

const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/svg+xml', '.svg'],
]);

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function sendJson(res, status, data, headers = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(body);
}

function readBodyJson(req, maxBytes = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeFolder(folder) {
  const clean = String(folder || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '');
  return clean || 'general';
}

function sanitizeFilename(name) {
  return String(name || 'upload')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-');
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = reqUrl.pathname;
  const method = req.method || 'GET';

  try {
    // Serve uploaded files at /uploads/...
    if (method === 'GET' && pathname.startsWith('/uploads/')) {
      const relPath = decodeURIComponent(pathname.slice('/uploads/'.length));
      const fullPath = path.resolve(UPLOADS_DIR, relPath);
      if (!fullPath.startsWith(path.resolve(UPLOADS_DIR)) || !fs.existsSync(fullPath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': EXT_TO_MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    // Health check
    if (method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, { ok: true });
      return;
    }

    // AUTH: Login
    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readBodyJson(req, 64 * 1024);
      const username = String(body.username || body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(username);
      if (!admin || !verifyPassword(password, admin.password_hash)) {
        sendJson(res, 401, { error: 'Invalid username or password.' });
        return;
      }

      const { rawToken } = createSession(admin.id, SESSION_SECRET);
      db.prepare('INSERT INTO revisions (action, summary) VALUES (?, ?)').run(
        'login',
        `Admin signed in (${admin.email})`,
      );

      sendJson(
        res,
        200,
        { admin: { id: admin.id, email: admin.email, name: admin.name } },
        { 'Set-Cookie': buildSessionCookie(rawToken, 60 * 60 * 24 * 7) },
      );
      return;
    }

    // AUTH: Logout
    if (method === 'POST' && pathname === '/api/auth/logout') {
      deleteSession(req, SESSION_SECRET);
      sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
      return;
    }

    // AUTH: Session Check
    if (method === 'GET' && pathname === '/api/auth/me') {
      const admin = getAuthenticatedAdmin(req, SESSION_SECRET);
      if (!admin) {
        sendJson(res, 401, { authenticated: false });
        return;
      }
      sendJson(res, 200, {
        authenticated: true,
        admin: { id: admin.id, email: admin.email, name: admin.name },
      });
      return;
    }

    // PUBLIC: Get Published Content
    if (method === 'GET' && pathname === '/api/content/published') {
      const row = db
        .prepare('SELECT published_json, published_at, version FROM site_content WHERE id = 1')
        .get();
      sendJson(res, 200, {
        content: JSON.parse(row.published_json),
        publishedAt: row.published_at,
        version: row.version,
      });
      return;
    }

    // PUBLIC: Visitor Contact Submission (from 3D Envelope)
    if (method === 'POST' && pathname === '/api/contact') {
      const body = await readBodyJson(req, 64 * 1024);
      const name = String(body.name || '').trim().slice(0, 120);
      const email = String(body.email || '').trim().slice(0, 180);
      const message = String(body.message || '').trim().slice(0, 2000);
      if (!name || !email || !message) {
        sendJson(res, 400, { error: 'Name, email, and message are required.' });
        return;
      }
      db.prepare('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)').run(
        name,
        email,
        message,
      );
      sendJson(res, 201, { ok: true });
      return;
    }

    // =========================================================
    // PROTECTED ADMIN ROUTES BELOW
    // =========================================================
    const admin = getAuthenticatedAdmin(req, SESSION_SECRET);
    if (!admin) {
      sendJson(res, 401, { error: 'Unauthorized. Please sign in.' });
      return;
    }

    // Change Password
    if (method === 'POST' && pathname === '/api/auth/change-password') {
      const body = await readBodyJson(req, 64 * 1024);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 8) {
        sendJson(res, 400, { error: 'New password must be at least 8 characters.' });
        return;
      }
      const row = db.prepare('SELECT * FROM admins WHERE id = ?').get(admin.id);
      if (!row || !verifyPassword(currentPassword, row.password_hash)) {
        sendJson(res, 400, { error: 'Current password is incorrect.' });
        return;
      }
      db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(
        hashPassword(newPassword),
        admin.id,
      );
      sendJson(res, 200, { ok: true });
      return;
    }

    // Get Draft & Published Status
    if (method === 'GET' && pathname === '/api/content/draft') {
      const row = db.prepare('SELECT * FROM site_content WHERE id = 1').get();
      sendJson(res, 200, {
        draft: JSON.parse(row.draft_json),
        published: JSON.parse(row.published_json),
        hasUnpublishedChanges: row.draft_json !== row.published_json,
        updatedAt: row.updated_at,
        publishedAt: row.published_at,
        version: row.version,
      });
      return;
    }

    // Save Draft
    if (method === 'PUT' && pathname === '/api/content/draft') {
      const body = await readBodyJson(req);
      if (!body || typeof body.content !== 'object') {
        sendJson(res, 400, { error: 'Invalid content payload.' });
        return;
      }
      const json = JSON.stringify(body.content);
      const summary = String(body.summary || 'Saved draft changes').slice(0, 140);
      db.prepare("UPDATE site_content SET draft_json = ?, updated_at = datetime('now') WHERE id = 1").run(
        json,
      );
      db.prepare('INSERT INTO revisions (action, summary, snapshot_json) VALUES (?, ?, ?)').run(
        'save_draft',
        summary,
        json,
      );

      const row = db.prepare('SELECT updated_at, published_json, draft_json, version FROM site_content WHERE id = 1').get();
      sendJson(res, 200, {
        ok: true,
        updatedAt: row.updated_at,
        version: row.version,
        hasUnpublishedChanges: row.draft_json !== row.published_json,
      });
      return;
    }

    // Publish Draft -> Live Website
    if (method === 'POST' && pathname === '/api/content/publish') {
      const body = await readBodyJson(req);
      if (body && typeof body.content === 'object') {
        const incoming = JSON.stringify(body.content);
        db.prepare("UPDATE site_content SET draft_json = ?, updated_at = datetime('now') WHERE id = 1").run(
          incoming,
        );
      }

      const row = db.prepare('SELECT draft_json, version FROM site_content WHERE id = 1').get();
      const nextVersion = (row?.version || 1) + 1;
      db.prepare(
        "UPDATE site_content SET published_json = draft_json, published_at = datetime('now'), version = ? WHERE id = 1",
      ).run(nextVersion);

      const summary = String(body?.summary || `Published version v${nextVersion}`).slice(0, 140);
      db.prepare('INSERT INTO revisions (action, summary, snapshot_json) VALUES (?, ?, ?)').run(
        'publish',
        summary,
        row.draft_json,
      );

      const updated = db.prepare('SELECT published_at, version FROM site_content WHERE id = 1').get();
      sendJson(res, 200, {
        ok: true,
        publishedAt: updated.published_at,
        version: updated.version,
        hasUnpublishedChanges: false,
      });
      return;
    }

    // Discard Draft (revert to Published)
    if (method === 'POST' && pathname === '/api/content/discard') {
      db.prepare(
        "UPDATE site_content SET draft_json = published_json, updated_at = datetime('now') WHERE id = 1",
      ).run();
      const row = db.prepare('SELECT draft_json, version FROM site_content WHERE id = 1').get();
      db.prepare('INSERT INTO revisions (action, summary) VALUES (?, ?)').run(
        'discard_draft',
        'Discarded unpublished draft changes',
      );
      sendJson(res, 200, {
        ok: true,
        draft: JSON.parse(row.draft_json),
        version: row.version,
        hasUnpublishedChanges: false,
      });
      return;
    }

    // Media List
    if (method === 'GET' && pathname === '/api/media') {
      const folder = reqUrl.searchParams.get('folder');
      const items =
        folder && folder !== 'all'
          ? db.prepare('SELECT * FROM media_assets WHERE folder = ? ORDER BY created_at DESC').all(folder)
          : db.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all();
      const folders = db
        .prepare('SELECT folder, COUNT(*) AS count FROM media_assets GROUP BY folder ORDER BY folder')
        .all();
      sendJson(res, 200, { items, folders });
      return;
    }

    // Media Upload (JPG, PNG, WEBP, SVG)
    if (method === 'POST' && pathname === '/api/media/upload') {
      const body = await readBodyJson(req, 15 * 1024 * 1024);
      const mimeType = String(body.mimeType || '').toLowerCase();
      const ext = ALLOWED_MIME.get(mimeType);
      if (!ext) {
        sendJson(res, 400, { error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, SVG.' });
        return;
      }

      const folder = sanitizeFolder(body.folder);
      const originalName = String(body.filename || `image${ext}`);
      const baseData = String(body.dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
      if (!baseData) {
        sendJson(res, 400, { error: 'Empty image payload.' });
        return;
      }

      const buffer = Buffer.from(baseData, 'base64');
      const id = crypto.randomUUID();
      const safeName = sanitizeFilename(path.basename(originalName, path.extname(originalName)));
      const storedFilename = `${id.slice(0, 8)}-${safeName}${ext}`;
      const folderDir = path.join(UPLOADS_DIR, folder);
      fs.mkdirSync(folderDir, { recursive: true });
      const filePath = path.join(folderDir, storedFilename);
      fs.writeFileSync(filePath, buffer);

      const url = `/uploads/${folder}/${storedFilename}`;
      const width = Number(body.width || 0);
      const height = Number(body.height || 0);

      db.prepare(
        `INSERT INTO media_assets (id, folder, filename, original_name, mime_type, size_bytes, width, height, url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(id, folder, storedFilename, originalName, mimeType, buffer.length, width, height, url);

      db.prepare('INSERT INTO revisions (action, summary) VALUES (?, ?)').run(
        'upload_media',
        `Uploaded ${originalName} to /${folder}`,
      );

      const asset = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
      sendJson(res, 201, { asset });
      return;
    }

    // Media Move / Rename Folder
    if (method === 'PATCH' && pathname.startsWith('/api/media/')) {
      const id = pathname.slice('/api/media/'.length);
      const body = await readBodyJson(req, 16 * 1024);
      const nextFolder = sanitizeFolder(body.folder);
      const item = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
      if (!item) {
        sendJson(res, 404, { error: 'Media asset not found.' });
        return;
      }

      if (item.url.startsWith('/uploads/') && item.folder !== nextFolder) {
        const oldPath = path.join(UPLOADS_DIR, item.folder, item.filename);
        const newDir = path.join(UPLOADS_DIR, nextFolder);
        fs.mkdirSync(newDir, { recursive: true });
        const newPath = path.join(newDir, item.filename);
        if (fs.existsSync(oldPath)) {
          fs.renameSync(oldPath, newPath);
        }
        const nextUrl = `/uploads/${nextFolder}/${item.filename}`;
        db.prepare('UPDATE media_assets SET folder = ?, url = ? WHERE id = ?').run(
          nextFolder,
          nextUrl,
          id,
        );
      } else {
        db.prepare('UPDATE media_assets SET folder = ? WHERE id = ?').run(nextFolder, id);
      }

      const updated = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
      sendJson(res, 200, { asset: updated });
      return;
    }

    // Media Delete
    if (method === 'DELETE' && pathname.startsWith('/api/media/')) {
      const id = pathname.slice('/api/media/'.length);
      const item = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
      if (!item) {
        sendJson(res, 404, { error: 'Media asset not found.' });
        return;
      }
      if (item.url.startsWith('/uploads/')) {
        const fullPath = path.join(UPLOADS_DIR, item.folder, item.filename);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      }
      db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
      db.prepare('INSERT INTO revisions (action, summary) VALUES (?, ?)').run(
        'delete_media',
        `Deleted ${item.original_name}`,
      );
      sendJson(res, 200, { ok: true });
      return;
    }

    // Revisions & Restore
    if (method === 'GET' && pathname === '/api/revisions') {
      const rows = db
        .prepare('SELECT id, action, summary, created_at, snapshot_json IS NOT NULL AS has_snapshot FROM revisions ORDER BY id DESC LIMIT 30')
        .all();
      sendJson(res, 200, { revisions: rows });
      return;
    }

    if (method === 'POST' && pathname.startsWith('/api/revisions/') && pathname.endsWith('/restore')) {
      const id = Number(pathname.split('/')[3]);
      const rev = db.prepare('SELECT * FROM revisions WHERE id = ?').get(id);
      if (!rev || !rev.snapshot_json) {
        sendJson(res, 404, { error: 'Restorable snapshot not found.' });
        return;
      }
      db.prepare("UPDATE site_content SET draft_json = ?, updated_at = datetime('now') WHERE id = 1").run(
        rev.snapshot_json,
      );
      db.prepare('INSERT INTO revisions (action, summary, snapshot_json) VALUES (?, ?, ?)').run(
        'save_draft',
        `Restored snapshot #${id} to draft`,
        rev.snapshot_json,
      );
      sendJson(res, 200, { ok: true, draft: JSON.parse(rev.snapshot_json) });
      return;
    }

    // Contact Messages Inbox
    if (method === 'GET' && pathname === '/api/contact') {
      const messages = db
        .prepare('SELECT * FROM contact_messages ORDER BY id DESC')
        .all();
      sendJson(res, 200, { messages });
      return;
    }

    if (method === 'PATCH' && pathname.startsWith('/api/contact/')) {
      const id = Number(pathname.slice('/api/contact/'.length));
      const body = await readBodyJson(req, 16 * 1024);
      db.prepare('UPDATE contact_messages SET is_read = ? WHERE id = ?').run(
        body.is_read ? 1 : 0,
        id,
      );
      sendJson(res, 200, { ok: true });
      return;
    }

    if (method === 'DELETE' && pathname.startsWith('/api/contact/')) {
      const id = Number(pathname.slice('/api/contact/'.length));
      db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
      sendJson(res, 200, { ok: true });
      return;
    }

    // Overview Stats
    if (method === 'GET' && pathname === '/api/stats') {
      const contentRow = db.prepare('SELECT * FROM site_content WHERE id = 1').get();
      const draft = JSON.parse(contentRow.draft_json);
      const mediaStats = db
        .prepare('SELECT COUNT(*) AS count, COALESCE(SUM(size_bytes), 0) AS totalBytes FROM media_assets')
        .get();
      const unreadRow = db
        .prepare('SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = 0')
        .get();
      const recentRevisions = db
        .prepare('SELECT id, action, summary, created_at FROM revisions ORDER BY id DESC LIMIT 8')
        .all();

      sendJson(res, 200, {
        version: contentRow.version,
        updatedAt: contentRow.updated_at,
        publishedAt: contentRow.published_at,
        hasUnpublishedChanges: contentRow.draft_json !== contentRow.published_json,
        counts: {
          projects: draft.projects?.length || 0,
          broll:
            114 -
            (draft.broll?.removedDefaultIds?.length || 0) +
            (draft.broll?.customItems?.length || 0),
          skills: draft.services?.skills?.length || 0,
          faqs: draft.faqs?.items?.length || 0,
          films: draft.about?.films?.length || 0,
          media: mediaStats?.count || 0,
          mediaBytes: mediaStats?.totalBytes || 0,
          unreadMessages: unreadRow?.count || 0,
        },
        recentRevisions,
      });
      return;
    }

    sendJson(res, 404, { error: 'API endpoint not found.' });
  } catch (err) {
    console.error('[CMS API Error]', err);
    sendJson(res, 500, { error: err instanceof Error ? err.message : 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`CMS Backend listening at http://127.0.0.1:${PORT}`);
});
