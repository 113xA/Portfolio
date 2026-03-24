import { NextResponse } from "next/server"
import { getContentOverview } from "@/lib/database"
import { unreadCount } from "@/lib/messages-store"

export const runtime = "nodejs"

export async function GET() {
  try {
    const overview = getContentOverview()
    return NextResponse.json({
      ...overview,
      unreadMessages: unreadCount(),
    })
  } catch (e) {
    console.error("admin stats GET:", e)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
