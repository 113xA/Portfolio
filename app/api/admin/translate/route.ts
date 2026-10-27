import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-api-guard"

const DEEPL_API_URL = "https://api-free.deepl.com/v2/translate"
const DEEPL_API_KEY = process.env.DEEPL_API_KEY

/**
 * Translate text using DeepL API
 * POST /api/admin/translate
 *
 * Body:
 * {
 *   text: string,
 *   sourceLanguage: "EN" | "FR",
 *   targetLanguage: "EN" | "FR",
 *   context?: string
 * }
 */
export async function POST(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied
  try {
    // Check if API key is configured
    if (!DEEPL_API_KEY) {
      return NextResponse.json(
        { error: "DeepL API key not configured" },
        { status: 500 }
      )
    }

    const body = await request.json()

    // Batch mode: { entries: { key, text }[], sourceLanguage, targetLanguage, context? }
    if (
      body &&
      Array.isArray(body.entries) &&
      body.entries.length > 0
    ) {
      const sourceLanguage = body.sourceLanguage as string
      const targetLanguage = body.targetLanguage as string
      const context =
        typeof body.context === "string" ? body.context : undefined

      if (!sourceLanguage || !targetLanguage) {
        return NextResponse.json(
          {
            error:
              "Missing required fields: entries, sourceLanguage, targetLanguage",
          },
          { status: 400 }
        )
      }
      if (sourceLanguage === targetLanguage) {
        return NextResponse.json(
          { error: "Source and target languages must be different" },
          { status: 400 }
        )
      }

      const results: { key: string; translated: string }[] = []
      for (const entry of body.entries) {
        const key = typeof entry?.key === "string" ? entry.key : ""
        const text = typeof entry?.text === "string" ? entry.text : ""
        if (!key) continue
        if (!text.trim()) {
          results.push({ key, translated: "" })
          continue
        }

        const formData = new URLSearchParams()
        formData.append("text", text)
        formData.append("source_lang", sourceLanguage.toUpperCase())
        formData.append("target_lang", targetLanguage.toUpperCase())
        formData.append("auth_key", DEEPL_API_KEY!)
        if (context) formData.append("context", context)

        const response = await fetch(DEEPL_API_URL, {
          method: "POST",
          body: formData,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        })

        if (!response.ok) {
          const errorText = await response.text()
          console.error("DeepL API error:", errorText)
          return NextResponse.json(
            {
              error: "Translation service error",
              details: errorText,
            },
            { status: response.status }
          )
        }

        const result = await response.json()
        const translatedText =
          result.translations?.[0]?.text != null
            ? String(result.translations[0].text)
            : ""
        results.push({ key, translated: translatedText })
      }

      return NextResponse.json({
        success: true,
        results,
        sourceLanguage,
        targetLanguage,
        timestamp: new Date().toISOString(),
      })
    }

    const { text, sourceLanguage, targetLanguage, context } = body

    // Validate input
    if (!text || !sourceLanguage || !targetLanguage) {
      return NextResponse.json(
        { error: "Missing required fields: text, sourceLanguage, targetLanguage" },
        { status: 400 }
      )
    }

    if (sourceLanguage === targetLanguage) {
      return NextResponse.json(
        { error: "Source and target languages must be different" },
        { status: 400 }
      )
    }

    // Call DeepL API
    const formData = new URLSearchParams()
    formData.append("text", text)
    formData.append("source_lang", sourceLanguage.toUpperCase())
    formData.append("target_lang", targetLanguage.toUpperCase())
    formData.append("auth_key", DEEPL_API_KEY)

    // Add context if provided (useful for consistent terminology)
    if (context) {
      formData.append("context", context)
    }

    const response = await fetch(DEEPL_API_URL, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("DeepL API error:", errorText)
      return NextResponse.json(
        {
          error: "Translation service error",
          details: errorText,
        },
        { status: response.status }
      )
    }

    const result = await response.json()

    // Extract translated text from DeepL response
    if (!result.translations || !result.translations[0]) {
      return NextResponse.json(
        { error: "Unexpected response format from DeepL" },
        { status: 500 }
      )
    }

    const translatedText = result.translations[0].text

    return NextResponse.json({
      success: true,
      originalText: text,
      translatedText: translatedText,
      sourceLanguage,
      targetLanguage,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Translation error:", error)
    return NextResponse.json(
      {
        error: "Internal server error during translation",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

/**
 * Health check / verify DeepL connection
 * GET /api/admin/translate
 */
export async function GET(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied
  return NextResponse.json({
    status: "ok",
    deepLConfigured: Boolean(DEEPL_API_KEY),
    message: "DeepL translation API endpoint ready",
  })
}
