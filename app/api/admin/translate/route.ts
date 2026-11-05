import { NextResponse } from "next/server"
import { z } from "zod"
import { adminRoute } from "@/lib/auth/guard"

const body = z.object({
  text: z.string().min(1).max(20_000),
  target: z.enum(["EN", "FR"]),
})

export const POST = adminRoute(async (request) => {
  const key = process.env.DEEPL_API_KEY
  if (!key) return NextResponse.json({ error: "DEEPL_API_KEY isn't set on the server." }, { status: 503 })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 })

  // Free-plan keys end in ":fx" and use a separate host.
  const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com"
  const response = await fetch(`https://${host}/v2/translate`, {
    method: "POST",
    headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      text: [parsed.data.text],
      target_lang: parsed.data.target === "EN" ? "EN-GB" : "FR",
      source_lang: parsed.data.target === "EN" ? "FR" : "EN",
    }),
  })
  if (!response.ok) {
    console.error("DeepL error", response.status)
    return NextResponse.json({ error: "The translation service returned an error." }, { status: 502 })
  }
  const data = (await response.json()) as { translations: Array<{ text: string }> }
  return NextResponse.json({ text: data.translations[0]?.text ?? "" })
})
