"use client"

import { useState, type ChangeEvent } from "react"
import { adminFetch } from "./api"

export type MediaItem = {
  id: string
  file: string
  original_name: string
  mime: string
  size: number
  width: number | null
  height: number | null
  alt: string
}

export function MediaLibrary({ initial, onPick }: { initial: MediaItem[]; onPick?: (url: string) => void }) {
  const [items, setItems] = useState(initial)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""
    setBusy(true)
    setError("")
    for (const file of files) {
      const body = new FormData()
      body.append("file", file)
      const result = await adminFetch("/api/admin/media", { method: "POST", body })
      if (result.ok) setItems((current) => [result.data.item as MediaItem, ...current])
      else setError(`${file.name}: ${result.error}`)
    }
    setBusy(false)
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete ${item.original_name}? Pages using it will show a broken image.`)) return
    const result = await adminFetch(`/api/admin/media/${item.id}`, { method: "DELETE" })
    if (result.ok) setItems((current) => current.filter((row) => row.id !== item.id))
    else setError(result.error)
  }

  return (
    <div>
      <label className="admin-button inline-block cursor-pointer">
        {busy ? "Uploading…" : "Upload files"}
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" className="sr-only" onChange={upload} disabled={busy} />
      </label>
      <p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, WebP, AVIF or PDF, up to 25 MB. Location data is removed from photos.</p>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No files yet.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="rounded border border-border bg-card p-2 text-xs">
              {item.mime.startsWith("image/") ? (
                // Admin thumbnail; the file is already resized on upload.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/media/${item.file}`} alt={item.alt} loading="lazy" className="aspect-square w-full rounded object-cover" />
              ) : (
                <div className="flex aspect-square items-center justify-center rounded bg-muted">PDF</div>
              )}
              <p className="mt-1 truncate" title={item.original_name}>{item.original_name}</p>
              <div className="mt-1 flex gap-1">
                {onPick ? (
                  <button type="button" className="admin-button" onClick={() => onPick(`/media/${item.file}`)}>
                    Use
                  </button>
                ) : (
                  <button type="button" className="admin-button" onClick={() => navigator.clipboard.writeText(`/media/${item.file}`)}>
                    Copy path
                  </button>
                )}
                {!onPick && (
                  <button type="button" className="admin-button" onClick={() => remove(item)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
