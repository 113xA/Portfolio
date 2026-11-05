import fs from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"
import { migrate } from "./db-schema.mjs"

let instance: Database.Database | null = null

/** Root of everything that must survive a deploy: database, uploads, backups. */
export function dataDir(): string {
  return process.env.PORTFOLIO_DATA_DIR || path.join(process.cwd(), "data")
}

export function getDb(): Database.Database {
  if (instance) return instance
  const dir = dataDir()
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, "portfolio.sqlite")
  const db = new Database(file)
  db.pragma("journal_mode = WAL")
  db.pragma("foreign_keys = ON")
  migrate(db, file)
  instance = db
  return db
}

/** Test helper: closes the connection so the next call reopens it. */
export function closeDb(): void {
  instance?.close()
  instance = null
}
