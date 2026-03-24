import { NextRequest, NextResponse } from "next/server"
import {
  listMessages,
  markMessageRead,
  markAllMessagesRead,
  deleteMessage,
  unreadCount,
} from "@/lib/messages-store"

export const runtime = "nodejs"

export async function GET() {
  try {
    const messages = listMessages(500)
    return NextResponse.json({ messages, unreadCount: unreadCount() })
  } catch (e) {
    console.error("admin messages GET:", e)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    if (body?.markAllRead === true) {
      markAllMessagesRead()
      return NextResponse.json({ ok: true, unreadCount: 0 })
    }
    const id = typeof body?.id === "string" ? body.id : ""
    const read = Boolean(body?.read)
    if (!id) {
      return NextResponse.json({ error: "id required" }, { status: 400 })
    }
    const ok = markMessageRead(id, read)
    return NextResponse.json({ ok, unreadCount: unreadCount() })
  } catch (e) {
    console.error("admin messages PATCH:", e)
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "id query required" }, { status: 400 })
    }
    const ok = deleteMessage(id)
    return NextResponse.json({ ok, unreadCount: unreadCount() })
  } catch (e) {
    console.error("admin messages DELETE:", e)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
