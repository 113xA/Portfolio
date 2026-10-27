import { NextRequest, NextResponse } from "next/server"
import { getContentOverview } from "@/lib/database"
import { unreadCount } from "@/lib/messages-store"
import { requireAdmin } from "@/lib/admin-api-guard"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied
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
