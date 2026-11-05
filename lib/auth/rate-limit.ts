import { getDb } from "@/lib/db"

type Row = { count: number; window_started_at: number; blocked_until: number }

export type LimitRule = {
  /** Attempts allowed inside the window. */
  max: number
  windowMs: number
  /** How long to refuse once the limit is reached. */
  blockMs: number
}

export function isBlocked(key: string, now = Date.now()): boolean {
  const row = getDb().prepare("SELECT * FROM rate_limits WHERE key = ?").get(key) as Row | undefined
  return Boolean(row && row.blocked_until > now)
}

/** Records one attempt. Returns true when this attempt reaches the limit. */
export function recordAttempt(key: string, rule: LimitRule, now = Date.now()): boolean {
  const db = getDb()
  const row = db.prepare("SELECT * FROM rate_limits WHERE key = ?").get(key) as Row | undefined
  const inWindow = row && now - row.window_started_at < rule.windowMs
  const count = inWindow ? row.count + 1 : 1
  const started = inWindow ? row.window_started_at : now
  const blocked = count >= rule.max ? now + rule.blockMs : 0
  db.prepare(
    `INSERT INTO rate_limits (key, count, window_started_at, blocked_until) VALUES (?, ?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET count = excluded.count,
       window_started_at = excluded.window_started_at, blocked_until = excluded.blocked_until`
  ).run(key, count, started, blocked)
  return blocked > 0
}

export function clearAttempts(key: string): void {
  getDb().prepare("DELETE FROM rate_limits WHERE key = ?").run(key)
}
