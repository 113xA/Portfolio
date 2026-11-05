import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { isBlocked, recordAttempt } from "@/lib/auth/rate-limit"
import { clientIp } from "@/lib/auth/request"
import { addContactMessage } from "@/lib/messages-store"

const LIMIT = { max: 5, windowMs: 60 * 60 * 1000, blockMs: 60 * 60 * 1000 }

const body = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(20_000),
  // Hidden from people. Only bots fill it in.
  website: z.string().max(500).optional(),
})

export async function POST(request: NextRequest) {
  const key = `contact:${clientIp(request.headers)}`
  if (isBlocked(key)) return NextResponse.json({ error: "limited" }, { status: 429 })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 })

  // Report success to bots so they don't retry, but store nothing.
  if (parsed.data.website) return NextResponse.json({ ok: true })

  recordAttempt(key, LIMIT)
  const { name, email, message } = parsed.data
  addContactMessage({ name, email, message })
  return NextResponse.json({ ok: true })
}
