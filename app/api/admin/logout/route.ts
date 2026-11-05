import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { revokeSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session"

export const POST = adminRoute(async (request, _context, token) => {
  revokeSession(token)
  audit("logout", "", clientIp(request.headers))
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 })
  return response
})
