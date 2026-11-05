import { DEFAULTS } from "@/content/defaults"
import { DOCUMENT_IDS, DOCUMENTS, type DocumentId } from "@/content/schema"
import { getDb } from "@/lib/db"
import { fieldsValidator, normalize } from "./fields"

const VERSIONS_KEPT = 30

type Row = {
  id: string
  draft: string | null
  published: string | null
  draft_updated_at: number | null
  published_at: number | null
}

export function isDocumentId(value: string): value is DocumentId {
  return (DOCUMENT_IDS as readonly string[]).includes(value)
}

function row(id: DocumentId): Row | undefined {
  return getDb().prepare("SELECT * FROM cms_documents WHERE id = ?").get(id) as Row | undefined
}

function parse(json: string | null | undefined): Record<string, unknown> | undefined {
  return json ? (JSON.parse(json) as Record<string, unknown>) : undefined
}

/** Published content, or the built-in defaults until something is published. */
export function getPublished(id: DocumentId): Record<string, unknown> {
  return normalize(DOCUMENTS[id].fields, parse(row(id)?.published), DEFAULTS[id])
}

/** Latest draft if one exists, otherwise what's published. */
export function getDraft(id: DocumentId): Record<string, unknown> {
  const current = row(id)
  return normalize(DOCUMENTS[id].fields, parse(current?.draft ?? current?.published), DEFAULTS[id])
}

export class ValidationError extends Error {
  constructor(readonly issues: Array<{ path: string; message: string }>) {
    super("Invalid content")
  }
}

/** Validates against the schema and strips unknown keys. */
export function validate(id: DocumentId, data: unknown): Record<string, unknown> {
  const result = fieldsValidator(DOCUMENTS[id].fields).safeParse(data)
  if (!result.success) {
    throw new ValidationError(
      result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }))
    )
  }
  if (id === "releases") {
    const items = (result.data as { items: Array<{ slug: string }> }).items
    const slugs = items.map((item) => item.slug)
    const invalid = slugs.findIndex((slug, index) => !slug || slugs.indexOf(slug) !== index)
    if (invalid >= 0) {
      throw new ValidationError([
        { path: `items.${invalid}.slug`, message: "Each release needs its own address" },
      ])
    }
  }
  return result.data
}

export function saveDraft(id: DocumentId, data: unknown, now = Date.now()): void {
  const clean = validate(id, data)
  getDb()
    .prepare(
      `INSERT INTO cms_documents (id, draft, draft_updated_at) VALUES (?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET draft = excluded.draft, draft_updated_at = excluded.draft_updated_at`
    )
    .run(id, JSON.stringify(clean), now)
}

/** Publishes the latest draft and records it in the version history. */
export function publish(id: DocumentId, now = Date.now()): void {
  const db = getDb()
  const data = JSON.stringify(validate(id, getDraft(id)))
  db.transaction(() => {
    db.prepare(
      `INSERT INTO cms_documents (id, published, published_at) VALUES (?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET published = excluded.published,
         published_at = excluded.published_at, draft = NULL, draft_updated_at = NULL`
    ).run(id, data, now)
    db.prepare("INSERT INTO cms_versions (document_id, data, created_at) VALUES (?, ?, ?)").run(id, data, now)
    db.prepare(
      `DELETE FROM cms_versions WHERE document_id = ? AND id NOT IN (
         SELECT id FROM cms_versions WHERE document_id = ? ORDER BY id DESC LIMIT ?
       )`
    ).run(id, id, VERSIONS_KEPT)
  })()
}

export function discardDraft(id: DocumentId): void {
  getDb()
    .prepare("UPDATE cms_documents SET draft = NULL, draft_updated_at = NULL WHERE id = ?")
    .run(id)
}

export function listVersions(id: DocumentId) {
  return getDb()
    .prepare("SELECT id, created_at FROM cms_versions WHERE document_id = ? ORDER BY id DESC")
    .all(id) as Array<{ id: number; created_at: number }>
}

/** Loads an old version into the draft. It goes live only when published again. */
export function restoreVersion(id: DocumentId, versionId: number): boolean {
  const version = getDb()
    .prepare("SELECT data FROM cms_versions WHERE id = ? AND document_id = ?")
    .get(versionId, id) as { data: string } | undefined
  if (!version) return false
  saveDraft(id, normalize(DOCUMENTS[id].fields, parse(version.data), DEFAULTS[id]))
  return true
}

export function documentStatus(id: DocumentId) {
  const current = row(id)
  return {
    hasDraft: Boolean(current?.draft),
    draftUpdatedAt: current?.draft_updated_at ?? null,
    publishedAt: current?.published_at ?? null,
  }
}

/** Most recent publish across the given documents, for the sitemap. */
export function lastPublished(ids: DocumentId[]): Date | undefined {
  const times = ids.map((id) => row(id)?.published_at ?? 0)
  const latest = Math.max(...times)
  return latest > 0 ? new Date(latest) : undefined
}

export function exportAll() {
  return {
    format: "portfolio-content",
    version: 1,
    exportedAt: new Date().toISOString(),
    documents: Object.fromEntries(DOCUMENT_IDS.map((id) => [id, getDraft(id)])),
  }
}

/** Imports into drafts, so nothing changes publicly until it's reviewed and published. */
export function importAll(payload: unknown): number {
  const documents = (payload as { documents?: Record<string, unknown> })?.documents
  if (!documents || typeof documents !== "object") {
    throw new ValidationError([{ path: "documents", message: "Not a content export file" }])
  }
  const entries = Object.entries(documents).filter(([id]) => isDocumentId(id)) as Array<[DocumentId, unknown]>
  // Validate everything first so a bad file changes nothing.
  const clean = entries.map(([id, data]) => [id, validate(id, data)] as const)
  getDb().transaction(() => clean.forEach(([id, data]) => saveDraft(id, data)))()
  return clean.length
}
