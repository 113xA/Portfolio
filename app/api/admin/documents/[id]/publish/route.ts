import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { isDocumentId, publish, ValidationError } from "@/lib/cms/store"

export const POST = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  if (!isDocumentId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  try {
    publish(id)
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: "Please fix the highlighted fields.", issues: error.issues }, { status: 422 })
    }
    throw error
  }
  audit("content.publish", id, clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
