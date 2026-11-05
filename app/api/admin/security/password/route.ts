import { NextResponse } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { checkPassword, setPassword } from "@/lib/auth/credentials"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/scrypt.mjs"
import { revokeAllSessions } from "@/lib/auth/session"

const body = z.object({
  current: z.string().max(1000),
  next: z.string().min(MIN_PASSWORD_LENGTH).max(1000),
})

export const POST = adminRoute(async (request, _context, token) => {
  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
      { status: 422 }
    )
  }
  if (!(await checkPassword(parsed.data.current))) {
    return NextResponse.json({ error: "The current password is incorrect." }, { status: 403 })
  }
  await setPassword(parsed.data.next)
  revokeAllSessions(token)
  audit("password.changed", "", clientIp(request.headers))
  return NextResponse.json({ ok: true })
})
