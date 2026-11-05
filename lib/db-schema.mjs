// Shared by the app (lib/db.ts) and the command-line scripts in scripts/.
import fs from "node:fs"
import path from "node:path"

export const LATEST_VERSION = 2

const MIGRATIONS = {
  1: `
    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
  `,
  2: `
    DROP TABLE IF EXISTS page_content;

    CREATE TABLE cms_documents (
      id TEXT PRIMARY KEY,
      draft TEXT,
      published TEXT,
      draft_updated_at INTEGER,
      published_at INTEGER
    );
    CREATE TABLE cms_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX cms_versions_document ON cms_versions (document_id, id DESC);

    CREATE TABLE media (
      id TEXT PRIMARY KEY,
      file TEXT NOT NULL UNIQUE,
      original_name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      alt TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      totp_secret TEXT,
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      totp_last_step INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE admin_sessions (
      token_hash TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      user_agent TEXT NOT NULL DEFAULT '',
      ip TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      window_started_at INTEGER NOT NULL,
      blocked_until INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at INTEGER NOT NULL,
      action TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      ip TEXT NOT NULL DEFAULT ''
    );
  `,
}

/** Applies pending migrations, copying the existing file first when it holds data. */
export function migrate(db, dbPath) {
  const current = db.pragma("user_version", { simple: true })
  if (current >= LATEST_VERSION) return

  const hasTables =
    db.prepare("SELECT COUNT(*) AS c FROM sqlite_master WHERE type = 'table'").get().c > 0
  if (hasTables) {
    const backupDir = path.join(path.dirname(dbPath), "backups")
    fs.mkdirSync(backupDir, { recursive: true })
    db.pragma("wal_checkpoint(TRUNCATE)")
    fs.copyFileSync(dbPath, path.join(backupDir, `pre-migration-v${current}-${Date.now()}.sqlite`))
  }

  for (let version = current + 1; version <= LATEST_VERSION; version++) {
    db.transaction(() => {
      db.exec(MIGRATIONS[version])
      db.pragma(`user_version = ${version}`)
    })()
  }
}
