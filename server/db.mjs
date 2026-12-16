import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(SERVER_DIR, 'uploads');
const DB_PATH = path.join(SERVER_DIR, 'cms.db');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS site_content (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    draft_json TEXT NOT NULL,
    published_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    published_at TEXT NOT NULL DEFAULT (datetime('now')),
    version INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS media_assets (
    id TEXT PRIMARY KEY,
    folder TEXT NOT NULL DEFAULT 'general',
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    width INTEGER NOT NULL DEFAULT 0,
    height INTEGER NOT NULL DEFAULT 0,
    url TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    summary TEXT NOT NULL,
    snapshot_json TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function ensureInitialContent(defaultContent) {
  const row = db.prepare('SELECT id FROM site_content WHERE id = 1').get();
  if (!row) {
    const json = JSON.stringify(defaultContent);
    db.prepare(
      'INSERT INTO site_content (id, draft_json, published_json, version) VALUES (1, ?, ?, 1)',
    ).run(json, json);
    db.prepare(
      'INSERT INTO revisions (action, summary, snapshot_json) VALUES (?, ?, ?)',
    ).run('publish', 'Initial website content seeded', json);
  }
}

export function seedDefaultMediaIfEmpty() {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM media_assets').get();
  if (countRow && countRow.count > 0) return;

  const publicHero = path.resolve(SERVER_DIR, '..', 'public', 'hero-prince.png');
  if (fs.existsSync(publicHero)) {
    const stat = fs.statSync(publicHero);
    db.prepare(
      `INSERT INTO media_assets (id, folder, filename, original_name, mime_type, size_bytes, width, height, url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run('seed-hero-prince', 'hero', 'hero-prince.png', 'hero-prince.png', 'image/png', stat.size, 365, 1024, '/hero-prince.png');
  }
}
