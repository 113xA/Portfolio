import { NextResponse } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { deleteMedia, updateMediaAlt } from "@/lib/cms/media"

const patch = z.object({ alt: z.string().max(500) })

export const PATCH = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  const parsed = patch.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 })
  if (!updateMediaAlt(id, parsed.data.alt)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
})

export const DELETE = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  if (!deleteMedia(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  audit("media.delete", id, clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
