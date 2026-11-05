import { NextResponse } from "next/server"
import { adminRoute } from "@/lib/auth/guard"
import { listMessages, markAllMessagesRead } from "@/lib/messages-store"

export const GET = adminRoute(() => NextResponse.json({ items: listMessages() }))

export const POST = adminRoute(() => {
  markAllMessagesRead()
  return NextResponse.json({ ok: true })
})
