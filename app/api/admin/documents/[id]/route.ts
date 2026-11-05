import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { isDocumentId, saveDraft, ValidationError } from "@/lib/cms/store"

export const PUT = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  if (!isDocumentId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  try {
    saveDraft(id, await request.json())
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: "Please fix the highlighted fields.", issues: error.issues }, { status: 422 })
    }
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
  audit("content.draft", id, clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
