"use client"

import { useState } from "react"
import type { ContactMessageRow } from "@/lib/messages-store"
import { adminFetch } from "./api"

export function MessagesList({ initial }: { initial: ContactMessageRow[] }) {
  const [items, setItems] = useState(initial)

  async function setRead(id: string, read: boolean) {
    const result = await adminFetch(`/api/admin/messages/${id}`, { method: "PATCH", json: { read } })
    if (result.ok) setItems((current) => current.map((item) => (item.id === id ? { ...item, read } : item)))
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this message? This can't be undone.")) return
    const result = await adminFetch(`/api/admin/messages/${id}`, { method: "DELETE" })
    if (result.ok) setItems((current) => current.filter((item) => item.id !== id))
  }

  async function markAll() {
    const result = await adminFetch("/api/admin/messages", { method: "POST" })
    if (result.ok) setItems((current) => current.map((item) => ({ ...item, read: true })))
  }

  if (items.length === 0) return <p className="text-sm text-muted-foreground">No messages yet.</p>

  return (
    <div>
      <button type="button" className="admin-button mb-4" onClick={markAll}>
        Mark all as read
      </button>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className={`rounded border border-border p-3 ${item.read ? "" : "bg-card"}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className={item.read ? "" : "font-medium"}>
                {item.name} · <a className="underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a>
              </span>
              <time className="text-xs text-muted-foreground">{new Date(item.timestamp).toLocaleString()}</time>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{item.message}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="admin-button" onClick={() => setRead(item.id, !item.read)}>
                Mark as {item.read ? "unread" : "read"}
              </button>
              <button type="button" className="admin-button" onClick={() => remove(item.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
