import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { dataDir, getDb } from "@/lib/db"

const MAX_BYTES = 25 * 1024 * 1024
const MAX_IMAGE_WIDTH = 2400

export type MediaRow = {
  id: string
  file: string
  original_name: string
  mime: string
  size: number
  width: number | null
  height: number | null
  alt: string
  created_at: number
}

export class UploadError extends Error {}

export function uploadsDir(): string {
  return path.join(dataDir(), "uploads")
}

export function mediaUrl(file: string): string {
  return `/media/${file}`
}

/**
 * Stores an upload under a random name. The type comes from the file's contents,
 * never its name or the browser's claim. Images are re-encoded, which drops EXIF
 * (including GPS) and anything hidden in the original. SVG isn't accepted because
 * it can carry scripts.
 */
export async function saveUpload(upload: File, now = Date.now()): Promise<MediaRow> {
  if (upload.size === 0) throw new UploadError("The file is empty.")
  if (upload.size > MAX_BYTES) throw new UploadError("The file is larger than 25 MB.")
  const input = Buffer.from(await upload.arrayBuffer())

  const id = crypto.randomUUID()
  let output: Buffer
  let extension: string
  let mime: string
  let width: number | null = null
  let height: number | null = null

  if (input.subarray(0, 5).toString("latin1") === "%PDF-") {
    output = input
    extension = "pdf"
    mime = "application/pdf"
  } else {
    let format: string | undefined
    try {
      format = (await sharp(input).metadata()).format
    } catch {
      throw new UploadError("Only JPEG, PNG, WebP, AVIF and PDF files can be uploaded.")
    }
    if (!format || !["jpeg", "png", "webp", "avif"].includes(format)) {
      throw new UploadError("Only JPEG, PNG, WebP, AVIF and PDF files can be uploaded.")
    }
    const pipeline = sharp(input).rotate().resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    // PNGs stay PNG: they're usually logos that people download.
    const encoded = await (format === "png" ? pipeline.png({ compressionLevel: 9 }) : pipeline.webp({ quality: 82 }))
      .toBuffer({ resolveWithObject: true })
      .catch(() => {
        throw new UploadError("This image file is damaged and can't be read.")
      })
    output = encoded.data
    width = encoded.info.width
    height = encoded.info.height
    extension = format === "png" ? "png" : "webp"
    mime = format === "png" ? "image/png" : "image/webp"
  }

  const file = `${id}.${extension}`
  fs.mkdirSync(uploadsDir(), { recursive: true })
  fs.writeFileSync(path.join(uploadsDir(), file), output)

  const row: MediaRow = {
    id,
    file,
    original_name: upload.name.slice(0, 200),
    mime,
    size: output.length,
    width,
    height,
    alt: "",
    created_at: now,
  }
  getDb()
    .prepare(
      `INSERT INTO media (id, file, original_name, mime, size, width, height, alt, created_at)
       VALUES (@id, @file, @original_name, @mime, @size, @width, @height, @alt, @created_at)`
    )
    .run(row)
  return row
}

export function listMedia(): MediaRow[] {
  return getDb().prepare("SELECT * FROM media ORDER BY created_at DESC").all() as MediaRow[]
}

export function findMediaByFile(file: string): MediaRow | undefined {
  return getDb().prepare("SELECT * FROM media WHERE file = ?").get(file) as MediaRow | undefined
}

export function updateMediaAlt(id: string, alt: string): boolean {
  return getDb().prepare("UPDATE media SET alt = ? WHERE id = ?").run(alt.slice(0, 500), id).changes > 0
}

export function deleteMedia(id: string): boolean {
  const db = getDb()
  const row = db.prepare("SELECT file FROM media WHERE id = ?").get(id) as { file: string } | undefined
  if (!row) return false
  db.prepare("DELETE FROM media WHERE id = ?").run(id)
  fs.rmSync(path.join(uploadsDir(), row.file), { force: true })
  return true
}
