import { NextResponse } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { deleteMessage, markMessageRead } from "@/lib/messages-store"

const patch = z.object({ read: z.boolean() })

export const PATCH = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  const parsed = patch.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 })
  if (!markMessageRead(id, parsed.data.read)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
})

export const DELETE = adminRoute<{ id: string }>(async (request, { params }) => {
  const { id } = await params
  if (!deleteMessage(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  audit("message.delete", id, clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
