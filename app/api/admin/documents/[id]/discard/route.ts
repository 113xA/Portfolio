import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { discardDraft, isDocumentId } from "@/lib/cms/store"

export const POST = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  if (!isDocumentId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  discardDraft(id)
  audit("content.discard", id, clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
