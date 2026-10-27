import fs from "fs"
import path from "path"
import Database from "better-sqlite3"

const dataDir = path.join(process.cwd(), "data")
const dbPath =
  process.env.PORTFOLIO_DB_PATH || path.join(dataDir, "portfolio.sqlite")

export function getPortfolioDbPath(): string {
  return dbPath
}

let dbInstance: Database.Database | null = null

export function getPortfolioDb(): Database.Database {
  if (dbInstance) return dbInstance

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  const db = new Database(dbPath)
  db.pragma("journal_mode = WAL")
  db.exec(`
    CREATE TABLE IF NOT EXISTS page_content (
      category TEXT NOT NULL,
      language TEXT NOT NULL,
      payload TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (category, language)
    );
    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
  `)
  dbInstance = db
  return db
}
