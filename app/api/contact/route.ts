import { NextRequest, NextResponse } from "next/server"
import { addContactMessage } from "@/lib/messages-store"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const name = typeof body.name === "string" ? body.name.trim() : ""
    const email = typeof body.email === "string" ? body.email.trim() : ""
    const message = typeof body.message === "string" ? body.message.trim() : ""

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "name, email, and message are required" },
        { status: 400 }
      )
    }
    if (email.length > 320 || name.length > 200 || message.length > 20000) {
      return NextResponse.json({ error: "Field too long" }, { status: 400 })
    }

    const row = addContactMessage({ name, email, message })
    return NextResponse.json({
      ok: true,
      id: row.id,
    })
  } catch (e) {
    console.error("contact POST:", e)
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
}
