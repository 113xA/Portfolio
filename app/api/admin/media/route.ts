import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { listMedia, saveUpload, UploadError } from "@/lib/cms/media"

export const GET = adminRoute(() => NextResponse.json({ items: listMedia() }))

export const POST = adminRoute(async (request) => {
  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 })
  try {
    const item = await saveUpload(file)
    audit("media.upload", item.file, clientIp(request.headers))
    return NextResponse.json({ item })
  } catch (error) {
    if (error instanceof UploadError) return NextResponse.json({ error: error.message }, { status: 422 })
    throw error
  }
})
