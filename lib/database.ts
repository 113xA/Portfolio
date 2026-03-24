import { getPortfolioDb } from "./portfolio-db"

export type Language = "en" | "fr"
export type Category =
  | "hub"
  | "opus"
  | "artist"
  | "studies"
  | "venture-lab"
  | "parcours"

export interface ContentEntry {
  [key: string]: unknown
  createdAt: string
  updatedAt: string
  lastTranslatedAt?: string
}

export interface DatabaseContent {
  content: {
    [key in Category]?: {
      [key in Language]?: ContentEntry
    }
  }
}

function rowToEntry(payload: string, createdAt: string, updatedAt: string): ContentEntry {
  let data: Record<string, unknown> = {}
  try {
    data = JSON.parse(payload) as Record<string, unknown>
  } catch {
    data = {}
  }
  return {
    ...data,
    createdAt,
    updatedAt,
  }
}

export function getContent(
  category: Category,
  language: Language
): ContentEntry | null {
  const db = getPortfolioDb()
  const row = db
    .prepare(
      `SELECT payload, created_at, updated_at FROM page_content WHERE category = ? AND language = ?`
    )
    .get(category, language) as
    | { payload: string; created_at: string; updated_at: string }
    | undefined

  if (!row) return null
  return rowToEntry(row.payload, row.created_at, row.updated_at)
}

export function getCategoryContent(category: Category): {
  en: ContentEntry | null
  fr: ContentEntry | null
} {
  return {
    en: getContent(category, "en"),
    fr: getContent(category, "fr"),
  }
}

export function getAllContent(): DatabaseContent {
  const db = getPortfolioDb()
  const rows = db
    .prepare(
      `SELECT category, language, payload, created_at, updated_at FROM page_content`
    )
    .all() as Array<{
    category: Category
    language: Language
    payload: string
    created_at: string
    updated_at: string
  }>

  const content: DatabaseContent["content"] = {}
  for (const r of rows) {
    if (!content[r.category]) content[r.category] = {}
    content[r.category]![r.language] = rowToEntry(
      r.payload,
      r.created_at,
      r.updated_at
    )
  }
  return { content }
}

export function updateContent(
  category: Category,
  language: Language,
  data: Record<string, unknown>
): ContentEntry {
  const db = getPortfolioDb()
  const now = new Date().toISOString()

  const existing = db
    .prepare(
      `SELECT payload, created_at FROM page_content WHERE category = ? AND language = ?`
    )
    .get(category, language) as
    | { payload: string; created_at: string }
    | undefined

  const {
    createdAt: _c,
    updatedAt: _u,
    lastTranslatedAt: _l,
    ...rest
  } = data as Record<string, unknown> & {
    createdAt?: string
    updatedAt?: string
    lastTranslatedAt?: string
  }

  const createdAt = existing?.created_at || now
  const payload = JSON.stringify(rest)

  db.prepare(
    `INSERT INTO page_content (category, language, payload, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(category, language) DO UPDATE SET
       payload = excluded.payload,
       updated_at = excluded.updated_at`
  ).run(category, language, payload, createdAt, now)

  return rowToEntry(payload, createdAt, now)
}

export function updateTranslationSync(
  category: Category,
  language: Language
): void {
  const row = getContent(category, language)
  if (!row) return
  const { createdAt, updatedAt, ...rest } = row
  updateContent(category, language, {
    ...rest,
    lastTranslatedAt: new Date().toISOString(),
  })
}

export function deleteContent(category: Category, language: Language): boolean {
  const db = getPortfolioDb()
  const r = db
    .prepare(
      `DELETE FROM page_content WHERE category = ? AND language = ?`
    )
    .run(category, language)
  return r.changes > 0
}

export function categoryExists(category: Category): boolean {
  const db = getPortfolioDb()
  const row = db
    .prepare(`SELECT 1 FROM page_content WHERE category = ? LIMIT 1`)
    .get(category)
  return Boolean(row)
}

export function countContentRows(): number {
  const db = getPortfolioDb()
  const row = db.prepare(`SELECT COUNT(*) as c FROM page_content`).get() as {
    c: number
  }
  return row.c
}

const ALL_CATEGORIES: Category[] = [
  "hub",
  "opus",
  "artist",
  "studies",
  "venture-lab",
  "parcours",
]

export function getContentOverview(): {
  rowCount: number
  byCategory: Record<Category, { en: boolean; fr: boolean }>
} {
  const db = getPortfolioDb()
  const byCategory = {} as Record<Category, { en: boolean; fr: boolean }>
  for (const c of ALL_CATEGORIES) {
    byCategory[c] = { en: false, fr: false }
  }
  const rows = db
    .prepare(`SELECT category, language FROM page_content`)
    .all() as Array<{ category: Category; language: Language }>
  for (const r of rows) {
    if (byCategory[r.category]) {
      byCategory[r.category][r.language] = true
    }
  }
  return { rowCount: rows.length, byCategory }
}
