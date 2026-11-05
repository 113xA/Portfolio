"use client"

import { useRef, useState } from "react"
import { adminFetch } from "./api"
import type { MediaItem } from "./media-library"
import { MediaLibrary } from "./media-library"

/** Picks a file from the media library, or takes a path typed by hand. */
export function MediaField({
  kind,
  value,
  onChange,
}: {
  kind: "image" | "file"
  value: string
  onChange: (value: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState<MediaItem[] | null>(null)

  async function open() {
    dialog.current?.showModal()
    const result = await adminFetch("/api/admin/media")
    if (result.ok) setItems(result.data.items as MediaItem[])
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {kind === "image" && value && (
        // Admin thumbnail of an arbitrary path; optimization isn't useful here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-14 w-14 rounded border border-border object-cover" />
      )}
      <input
        aria-label="File path"
        className="admin-input min-w-0 flex-1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="/media/…"
      />
      <button type="button" className="admin-button" onClick={open}>
        Choose
      </button>
      {value && (
        <button type="button" className="admin-button" onClick={() => onChange("")}>
          Clear
        </button>
      )}
      <dialog ref={dialog} className="m-auto w-[min(56rem,92vw)] rounded border border-border bg-background p-4 text-foreground backdrop:bg-black/60">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-medium">Choose a file</p>
          <button type="button" className="admin-button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        {items === null ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <MediaLibrary
            initial={items}
            onPick={(url) => {
              onChange(url)
              dialog.current?.close()
            }}
          />
        )}
      </dialog>
    </div>
  )
}
