import { getDb } from "@/lib/db"

const KEEP = 1000

export function audit(action: string, detail = "", ip = ""): void {
  const db = getDb()
  db.prepare("INSERT INTO audit_log (at, action, detail, ip) VALUES (?, ?, ?, ?)").run(
    Date.now(),
    action,
    detail,
    ip
  )
  db.prepare("DELETE FROM audit_log WHERE id <= (SELECT MAX(id) FROM audit_log) - ?").run(KEEP)
}

export function listAudit(limit = 100) {
  return getDb().prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?").all(limit) as Array<{
    id: number
    at: number
    action: string
    detail: string
    ip: string
  }>
}
