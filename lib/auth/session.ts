import crypto from "node:crypto"
import { getDb } from "@/lib/db"

const IDLE_MS = 12 * 60 * 60 * 1000
const ABSOLUTE_MS = 7 * 24 * 60 * 60 * 1000
const TOUCH_INTERVAL_MS = 60 * 1000

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session"

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: ABSOLUTE_MS / 1000,
  }
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

export type SessionRow = {
  token_hash: string
  created_at: number
  last_seen_at: number
  expires_at: number
  user_agent: string
  ip: string
}

/** Only the hash is stored, so reading the database doesn't yield a usable token. */
export function createSession(userAgent: string, ip: string, now = Date.now()): string {
  const token = crypto.randomBytes(32).toString("base64url")
  const db = getDb()
  db.prepare("DELETE FROM admin_sessions WHERE expires_at < ? OR last_seen_at < ?").run(now, now - IDLE_MS)
  db.prepare(
    `INSERT INTO admin_sessions (token_hash, created_at, last_seen_at, expires_at, user_agent, ip)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(hashToken(token), now, now, now + ABSOLUTE_MS, userAgent.slice(0, 200), ip)
  return token
}

export function validateSession(token: string | undefined, now = Date.now()): SessionRow | null {
  if (!token) return null
  const db = getDb()
  const hash = hashToken(token)
  const row = db.prepare("SELECT * FROM admin_sessions WHERE token_hash = ?").get(hash) as
    | SessionRow
    | undefined
  if (!row) return null
  if (row.expires_at < now || now - row.last_seen_at > IDLE_MS) {
    db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(hash)
    return null
  }
  if (now - row.last_seen_at > TOUCH_INTERVAL_MS) {
    db.prepare("UPDATE admin_sessions SET last_seen_at = ? WHERE token_hash = ?").run(now, hash)
  }
  return row
}

export function revokeSession(token: string): void {
  getDb().prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(hashToken(token))
}

export function revokeAllSessions(exceptToken?: string): void {
  const db = getDb()
  if (exceptToken) {
    db.prepare("DELETE FROM admin_sessions WHERE token_hash != ?").run(hashToken(exceptToken))
  } else {
    db.prepare("DELETE FROM admin_sessions").run()
  }
}

export function listSessions(token: string) {
  const rows = getDb()
    .prepare("SELECT * FROM admin_sessions ORDER BY last_seen_at DESC")
    .all() as SessionRow[]
  const current = hashToken(token)
  return rows.map(({ token_hash, ...row }) => ({ ...row, current: token_hash === current }))
}
