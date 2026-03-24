import { NextRequest, NextResponse } from "next/server"
import { getContent, type Category, type Language } from "@/lib/database"

export const runtime = "nodejs"

const categories: Category[] = [
  "hub",
  "opus",
  "artist",
  "studies",
  "venture-lab",
  "parcours",
]

function isCategory(v: string | null): v is Category {
  return v !== null && categories.includes(v as Category)
}

function isLanguage(v: string | null): v is Language {
  return v === "en" || v === "fr"
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams
  const category = sp.get("category")
  const language = (sp.get("language") ?? sp.get("lang")) as string | null

  if (!isCategory(category) || !isLanguage(language)) {
    return NextResponse.json(
      { error: "Invalid or missing category or language" },
      { status: 400 }
    )
  }

  const row = getContent(category, language)
  if (!row) {
    return NextResponse.json({ category, language, fields: {} })
  }

  const { createdAt: _c, updatedAt: _u, lastTranslatedAt: _l, ...rest } = row
  const fields: Record<string, string> = {}
  for (const [k, v] of Object.entries(rest)) {
    if (typeof v === "string") fields[k] = v
  }
  return NextResponse.json({ category, language, fields })
}
