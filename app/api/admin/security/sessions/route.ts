import { NextResponse } from "next/server"
import { audit } from "@/lib/auth/audit"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { revokeAllSessions, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session"

/** Log out everywhere, including this browser. */
export const DELETE = adminRoute(async (request) => {
  revokeAllSessions()
  audit("sessions.revoked", "", clientIp(request.headers))
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 })
  return response
})
