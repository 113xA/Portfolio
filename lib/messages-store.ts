import { getPortfolioDb } from "./portfolio-db"

export interface ContactMessageRow {
  id: string
  name: string
  email: string
  message: string
  read: boolean
  timestamp: number
}

export function listMessages(limit = 500): ContactMessageRow[] {
  const db = getPortfolioDb()
  const rows = db
    .prepare(
      `SELECT id, name, email, message, read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT ?`
    )
    .all(limit) as Array<{
    id: string
    name: string
    email: string
    message: string
    read: number
    created_at: number
  }>
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    message: r.message,
    read: Boolean(r.read),
    timestamp: r.created_at,
  }))
}

export function addContactMessage(data: {
  name: string
  email: string
  message: string
}): ContactMessageRow {
  const db = getPortfolioDb()
  const id = crypto.randomUUID()
  const created_at = Date.now()
  db.prepare(
    `INSERT INTO contact_messages (id, name, email, message, read, created_at) VALUES (?, ?, ?, ?, 0, ?)`
  ).run(id, data.name.trim(), data.email.trim(), data.message.trim(), created_at)
  return {
    id,
    name: data.name.trim(),
    email: data.email.trim(),
    message: data.message.trim(),
    read: false,
    timestamp: created_at,
  }
}

export function markMessageRead(id: string, read: boolean): boolean {
  const db = getPortfolioDb()
  const r = db.prepare(`UPDATE contact_messages SET read = ? WHERE id = ?`).run(
    read ? 1 : 0,
    id
  )
  return r.changes > 0
}

export function markAllMessagesRead(): void {
  const db = getPortfolioDb()
  db.prepare(`UPDATE contact_messages SET read = 1`).run()
}

export function deleteMessage(id: string): boolean {
  const db = getPortfolioDb()
  const r = db.prepare(`DELETE FROM contact_messages WHERE id = ?`).run(id)
  return r.changes > 0
}

export function unreadCount(): number {
  const db = getPortfolioDb()
  const row = db
    .prepare(`SELECT COUNT(*) as c FROM contact_messages WHERE read = 0`)
    .get() as { c: number }
  return row.c
}
