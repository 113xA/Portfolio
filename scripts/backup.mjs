#!/usr/bin/env node
/**
 * Safe online backup of the database and uploads. Schedule it nightly with cron.
 * Keeps the most recent BACKUP_KEEP copies (default 14).
 */
import fs from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"

const dataDir = process.env.PORTFOLIO_DATA_DIR || path.join(process.cwd(), "data")
const backupRoot = process.env.BACKUP_DIR || path.join(dataDir, "backups", "nightly")
const keep = Number(process.env.BACKUP_KEEP || 14)
const stamp = new Date().toISOString().replace(/[:.]/g, "-")
const target = path.join(backupRoot, stamp)

fs.mkdirSync(target, { recursive: true })
const db = new Database(path.join(dataDir, "portfolio.sqlite"), { readonly: true })
await db.backup(path.join(target, "portfolio.sqlite"))
db.close()

const uploads = path.join(dataDir, "uploads")
if (fs.existsSync(uploads)) fs.cpSync(uploads, path.join(target, "uploads"), { recursive: true })

const old = fs.readdirSync(backupRoot).sort().reverse().slice(keep)
for (const name of old) fs.rmSync(path.join(backupRoot, name), { recursive: true })
console.log(`Backup written to ${target}`)
