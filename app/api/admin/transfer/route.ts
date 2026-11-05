import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { exportAll, importAll, ValidationError } from "@/lib/cms/store"

export const GET = adminRoute((request) => {
  audit("content.export", "", clientIp(request.headers))
  return new NextResponse(JSON.stringify(exportAll(), null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="portfolio-content-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  })
})

/** Imports into drafts. Nothing changes publicly until each document is published. */
export const POST = adminRoute(async (request) => {
  const payload = await request.json().catch(() => null)
  try {
    const count = importAll(payload)
    audit("content.import", String(count), clientIp(request.headers))
    return NextResponse.json({ count })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: "This file can't be imported.", issues: error.issues }, { status: 422 })
    }
    throw error
  }
})
