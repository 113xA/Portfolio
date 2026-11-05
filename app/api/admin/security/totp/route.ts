import { NextResponse } from "next/server"
import { z } from "zod"
import { audit } from "@/lib/auth/audit"
import { checkPassword, checkTotp, disableTotp, enableTotp } from "@/lib/auth/credentials"
import { adminRoute } from "@/lib/auth/guard"
import { clientIp } from "@/lib/auth/request"
import { generateTotpSecret, totpUri } from "@/lib/auth/totp"

const body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start") }),
  z.object({ action: z.literal("confirm"), secret: z.string().max(64), code: z.string().max(10) }),
  z.object({ action: z.literal("disable"), password: z.string().max(1000) }),
])

export const POST = adminRoute(async (request) => {
  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 })
  const input = parsed.data
  const ip = clientIp(request.headers)

  if (input.action === "start") {
    const secret = generateTotpSecret()
    return NextResponse.json({ secret, uri: totpUri(secret, "Portfolio admin") })
  }
  if (input.action === "confirm") {
    if (!checkTotp(input.code.replace(/\s/g, ""), input.secret)) {
      return NextResponse.json({ error: "That code isn't right. Try the next one." }, { status: 422 })
    }
    enableTotp(input.secret)
    audit("totp.enabled", "", ip)
    return NextResponse.json({ ok: true })
  }
  if (!(await checkPassword(input.password))) {
    return NextResponse.json({ error: "The password is incorrect." }, { status: 403 })
  }
  disableTotp()
  audit("totp.disabled", "", ip)
  return NextResponse.json({ ok: true })
})
