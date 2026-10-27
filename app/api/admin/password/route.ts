import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-api-guard"
import { verifyPassword, setPasswordFromPlain } from "@/lib/admin-auth"

export const runtime = "nodejs"

/**
 * POST /api/admin/password
 * Body: { currentPassword: string, newPassword: string }
 */
export async function POST(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied

  try {
    const body = await request.json()
    const current =
      typeof body?.currentPassword === "string" ? body.currentPassword : ""
    const next = typeof body?.newPassword === "string" ? body.newPassword : ""

    if (!current || !next) {
      return NextResponse.json(
        { error: "currentPassword and newPassword required" },
        { status: 400 }
      )
    }
    if (next.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters" },
        { status: 400 }
      )
    }
    if (!verifyPassword(current)) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 401 }
      )
    }

    setPasswordFromPlain(next)
    return NextResponse.json({ ok: true, message: "Password updated" })
  } catch (e) {
    console.error("admin password POST:", e)
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
}
