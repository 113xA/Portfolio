import fs from "node:fs"
import path from "node:path"
import { NextResponse } from "next/server"
import { findMediaByFile, uploadsDir } from "@/lib/cms/media"

/** Serves uploads. Only files registered in the database can be reached, by exact name. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const media = findMediaByFile(file)
  if (!media) return new NextResponse("Not found", { status: 404 })

  const content = await fs.promises.readFile(path.join(uploadsDir(), media.file)).catch(() => null)
  if (!content) return new NextResponse("Not found", { status: 404 })

  return new NextResponse(new Uint8Array(content), {
    headers: {
      "Content-Type": media.mime,
      "Content-Length": String(content.length),
      // File names are random and contents never change.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
}
