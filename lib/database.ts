import fs from "fs"
import path from "path"

const dbPath = path.join(process.cwd(), "db.json")

export type Language = "en" | "fr"
export type Category = "hub" | "opus" | "artist" | "studies" | "venture-lab" | "parcours"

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

// Initialize or read database
function getDatabase(): DatabaseContent {
  try {
    if (!fs.existsSync(dbPath)) {
      const emptyDb: DatabaseContent = { content: {} }
      fs.writeFileSync(dbPath, JSON.stringify(emptyDb, null, 2))
      return emptyDb
    }
    const data = fs.readFileSync(dbPath, "utf-8")
    return JSON.parse(data)
  } catch (error) {
    console.error("Error reading database:", error)
    return { content: {} }
  }
}

// Write database atomically
function saveDatabase(data: DatabaseContent): void {
  try {
    // Write to temp file first
    const tempPath = dbPath + ".tmp"
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2))
    // Atomically move temp to actual file
    fs.renameSync(tempPath, dbPath)
  } catch (error) {
    console.error("Error saving database:", error)
    throw error
  }
}

/**
 * Get content for a specific category and language
 */
export function getContent(
  category: Category,
  language: Language
): ContentEntry | null {
  const db = getDatabase()
  return db.content[category]?.[language] || null
}

/**
 * Get all content for a category (both languages)
 */
export function getCategoryContent(
  category: Category
): { en: ContentEntry | null; fr: ContentEntry | null } {
  const db = getDatabase()
  return {
    en: db.content[category]?.en || null,
    fr: db.content[category]?.fr || null,
  }
}

/**
 * Get all content from database
 */
export function getAllContent(): DatabaseContent {
  return getDatabase()
}

/**
 * Update content for a specific category and language
 */
export function updateContent(
  category: Category,
  language: Language,
  data: Omit<ContentEntry, "createdAt" | "updatedAt">
): ContentEntry {
  const db = getDatabase()

  // Ensure category exists
  if (!db.content[category]) {
    db.content[category] = {}
  }

  // Get existing content or create new
  const existing = db.content[category]![language]
  const now = new Date().toISOString()

  const updated: ContentEntry = {
    ...data,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }

  db.content[category]![language] = updated
  saveDatabase(db)

  return updated
}

/**
 * Update translation sync timestamp
 */
export function updateTranslationSync(
  category: Category,
  language: Language
): void {
  const db = getDatabase()

  if (db.content[category]?.[language]) {
    db.content[category]![language]!.lastTranslatedAt = new Date().toISOString()
    saveDatabase(db)
  }
}

/**
 * Delete content for a specific category and language
 */
export function deleteContent(category: Category, language: Language): boolean {
  const db = getDatabase()

  if (!db.content[category]?.[language]) {
    return false
  }

  delete db.content[category]![language]
  saveDatabase(db)

  return true
}

/**
 * Check if category exists and has content
 */
export function categoryExists(category: Category): boolean {
  const db = getDatabase()
  return Boolean(db.content[category])
}
