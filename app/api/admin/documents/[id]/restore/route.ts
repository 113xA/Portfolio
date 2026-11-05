import { NextResponse } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { isDocumentId, restoreVersion } from "@/lib/cms/store"

const body = z.object({ versionId: z.number().int().positive() })

export const POST = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  if (!isDocumentId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success || !restoreVersion(id, parsed.data.versionId)) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 })
  }
  audit("content.restore", `${id} v${parsed.data.versionId}`, clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
