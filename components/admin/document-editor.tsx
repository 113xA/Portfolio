"use client"

import { useCallback, useEffect, useState } from "react"
import type { DocumentDefinition } from "@/content/schema"
import { adminFetch } from "./api"
import { FieldEditor } from "./field-editor"

type Status = { hasDraft: boolean; draftUpdatedAt: number | null; publishedAt: number | null }
type Version = { id: number; created_at: number }
type Issue = { path: string; message: string }

const when = (time: number) => new Date(time).toLocaleString()

export function DocumentEditor({
  definition,
  initial,
  status,
  versions,
}: {
  definition: DocumentDefinition
  initial: Record<string, unknown>
  status: Status
  versions: Version[]
}) {
  const [data, setData] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [issues, setIssues] = useState<Issue[]>([])
  const [hasDraft, setHasDraft] = useState(status.hasDraft)
  const url = `/api/admin/documents/${definition.id}`

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const save = useCallback(async (): Promise<boolean> => {
    setBusy(true)
    setIssues([])
    const result = await adminFetch(url, { method: "PUT", json: data })
    setBusy(false)
    if (!result.ok) {
      setIssues((result.data.issues as Issue[]) ?? [])
      setNotice(result.error)
      return false
    }
    setDirty(false)
    setHasDraft(true)
    setNotice("Draft saved. Not live yet.")
    return true
  }, [data, url])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault()
        void save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [save])

  async function publish() {
    if (!(await save())) return
    const result = await adminFetch(`${url}/publish`, { method: "POST" })
    if (!result.ok) {
      setIssues((result.data.issues as Issue[]) ?? [])
      setNotice(result.error)
      return
    }
    window.location.reload()
  }

  async function preview() {
    // Opened before awaiting, otherwise browsers treat it as a blocked popup.
    const tab = window.open("", "_blank")
    if (!(await save())) {
      tab?.close()
      return
    }
    if (tab) tab.location.href = `/api/admin/preview?path=${encodeURIComponent(definition.previewPath)}`
  }

  async function discard() {
    if (!window.confirm("Discard unpublished changes to this section?")) return
    await adminFetch(`${url}/discard`, { method: "POST" })
    setDirty(false)
    window.location.reload()
  }

  async function restore(versionId: number) {
    if (!window.confirm("Load this version into the draft? It won't go live until you publish.")) return
    await adminFetch(`${url}/restore`, { method: "POST", json: { versionId } })
    setDirty(false)
    window.location.reload()
  }

  return (
    <div className="max-w-5xl pb-24">
      <h1 className="text-2xl">{definition.title}</h1>
      <p className="mb-8 text-sm text-muted-foreground">{definition.description}</p>

      <div className="space-y-6">
        {definition.fields.map((field) => (
          <FieldEditor
            key={field.key}
            field={field}
            path={field.key}
            issues={issues}
            value={data[field.key]}
            onChange={(value) => {
              setData((current) => ({ ...current, [field.key]: value }))
              setDirty(true)
            }}
          />
        ))}
      </div>

      <details className="mt-10 border-t border-border pt-4 text-sm">
        <summary className="cursor-pointer">Version history ({versions.length})</summary>
        {versions.length === 0 ? (
          <p className="mt-2 text-muted-foreground">Nothing published yet.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {versions.map((version) => (
              <li key={version.id} className="flex items-center justify-between gap-4">
                <span>{when(version.created_at)}</span>
                <button type="button" className="admin-button" onClick={() => restore(version.id)}>
                  Restore
                </button>
              </li>
            ))}
          </ul>
        )}
      </details>

      <div className="fixed inset-x-0 bottom-0 flex flex-wrap items-center gap-2 border-t border-border bg-background p-3 md:left-56">
        <button type="button" disabled={busy} onClick={publish} className="admin-button admin-button-primary">
          Publish
        </button>
        <button type="button" disabled={busy} onClick={save} className="admin-button">
          Save draft
        </button>
        <button type="button" disabled={busy} onClick={preview} className="admin-button">
          Preview
        </button>
        {hasDraft && (
          <button type="button" disabled={busy} onClick={discard} className="admin-button">
            Discard draft
          </button>
        )}
        <span role="status" className="text-sm text-muted-foreground">
          {dirty
            ? "Unsaved changes"
            : notice || (status.publishedAt ? `Published ${when(status.publishedAt)}` : "Showing default content")}
        </span>
      </div>
    </div>
  )
}
