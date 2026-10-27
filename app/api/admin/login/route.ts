import { NextRequest, NextResponse } from "next/server"
import {
  createSessionToken,
  verifyPassword,
  ADMIN_SESSION_COOKIE,
  adminSessionCookieOptions,
} from "@/lib/admin-auth"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const password = typeof body?.password === "string" ? body.password : ""
    if (!password) {
      return NextResponse.json({ error: "Password required" }, { status: 400 })
    }
    if (!verifyPassword(password)) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 })
    }
    let token: string
    try {
      token = createSessionToken()
    } catch {
      return NextResponse.json(
        {
          error:
            "Server misconfiguration: set ADMIN_SESSION_SECRET in production",
        },
        { status: 503 }
      )
    }
    const res = NextResponse.json({ ok: true })
    res.cookies.set(ADMIN_SESSION_COOKIE, token, adminSessionCookieOptions())
    return res
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
}
