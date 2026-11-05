import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { checkPassword, checkTotp, isConfigured, totpEnabled } from "@/lib/auth/credentials"
import { clearAttempts, isBlocked, recordAttempt, type LimitRule } from "@/lib/auth/rate-limit"
import { clientIp, isSameOrigin } from "@/lib/auth/request"
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session"

const QUARTER_HOUR = 15 * 60 * 1000
const PER_ADDRESS: LimitRule = { max: 5, windowMs: QUARTER_HOUR, blockMs: QUARTER_HOUR }
// Slows down attacks spread across many addresses.
const OVERALL: LimitRule = { max: 30, windowMs: 60 * 60 * 1000, blockMs: QUARTER_HOUR }

const body = z.object({
  password: z.string().min(1).max(1000),
  code: z.string().max(10).optional(),
})

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  if (!isConfigured()) {
    return NextResponse.json({ error: "No admin password has been set yet." }, { status: 503 })
  }

  const ip = clientIp(request.headers)
  const addressKey = `login:${ip}`
  if (isBlocked(addressKey) || isBlocked("login:all")) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 })
  }

  const parsed = body.safeParse(await request.json().catch(() => null))
  const passwordOk = parsed.success && (await checkPassword(parsed.data.password))
  const codeOk =
    passwordOk && (!totpEnabled() || checkTotp(parsed.data.code?.replace(/\s/g, "") ?? ""))

  if (!codeOk) {
    const locked = recordAttempt(addressKey, PER_ADDRESS)
    recordAttempt("login:all", OVERALL)
    audit(locked ? "login.locked" : "login.failed", "", ip)
    return NextResponse.json({ error: "Incorrect password or code." }, { status: 401 })
  }

  clearAttempts(addressKey)
  audit("login.success", "", ip)
  const token = createSession(request.headers.get("user-agent") ?? "", ip)
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions())
  return response
}
