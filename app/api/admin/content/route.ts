import { NextRequest, NextResponse } from "next/server"
import {
  getContent,
  getCategoryContent,
  getAllContent,
  updateContent,
  deleteContent,
  Category,
  Language,
} from "@/lib/database"
import { requireAdmin } from "@/lib/admin-api-guard"

export const runtime = "nodejs"

/**
 * Content API Handler
 *
 * GET /api/admin/content?category=hub&language=en
 * - Get content for specific category/language
 *
 * GET /api/admin/content?category=hub
 * - Get all language versions for a category
 *
 * GET /api/admin/content
 * - Get all content
 *
 * PUT /api/admin/content?category=hub&language=en
 * - Update content for category/language (JSON body)
 *
 * DELETE /api/admin/content?category=hub&language=en
 * - Delete content for category/language
 */

// Validate category
function isValidCategory(value: unknown): value is Category {
  const validCategories: Category[] = [
    "hub",
    "opus",
    "artist",
    "studies",
    "venture-lab",
    "parcours",
  ]
  return validCategories.includes(value as Category)
}

// Validate language
function isValidLanguage(value: unknown): value is Language {
  const validLanguages: Language[] = ["en", "fr"]
  return validLanguages.includes(value as Language)
}

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category") as Category | null
    const language = searchParams.get("language") as Language | null

    // Get all content
    if (!category) {
      return NextResponse.json(getAllContent())
    }

    // Validate category
    if (!isValidCategory(category)) {
      return NextResponse.json(
        { error: "Invalid category", categoryProvidedValue: category },
        { status: 400 }
      )
    }

    // Get all languages for category
    if (!language) {
      const data = getCategoryContent(category)
      return NextResponse.json({
        category,
        en: data.en,
        fr: data.fr,
      })
    }

    // Validate language
    if (!isValidLanguage(language)) {
      return NextResponse.json(
        { error: "Invalid language", languageProvidedValue: language },
        { status: 400 }
      )
    }

    // Get specific content (empty object when no row — CMS starts blank)
    const content = getContent(category, language)
    return NextResponse.json({
      category,
      language,
      content: content ?? {},
    })
  } catch (error) {
    console.error("Content GET error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category") as Category | null
    const language = searchParams.get("language") as Language | null

    // Validate parameters
    if (!category || !language) {
      return NextResponse.json(
        {
          error: "Missing required query parameters: category, language",
        },
        { status: 400 }
      )
    }

    if (!isValidCategory(category)) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 }
      )
    }

    if (!isValidLanguage(language)) {
      return NextResponse.json(
        { error: "Invalid language" },
        { status: 400 }
      )
    }

    // Get request body
    const body = await request.json()

    // Validate body structure
    if (typeof body !== "object" || body === null) {
      return NextResponse.json(
        { error: "Request body must be a JSON object" },
        { status: 400 }
      )
    }

    // Remove system fields if they exist (will be set by updateContent)
    const { createdAt: _createdAt, updatedAt: _updatedAt, ...contentData } = body

    // Update content
    const updated = updateContent(category, language, contentData)

    return NextResponse.json({
      success: true,
      message: `Content updated for ${category} (${language})`,
      category,
      language,
      content: updated,
    })
  } catch (error) {
    console.error("Content PUT error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category") as Category | null
    const language = searchParams.get("language") as Language | null

    // Validate parameters
    if (!category || !language) {
      return NextResponse.json(
        {
          error: "Missing required query parameters: category, language",
        },
        { status: 400 }
      )
    }

    if (!isValidCategory(category)) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 }
      )
    }

    if (!isValidLanguage(language)) {
      return NextResponse.json(
        { error: "Invalid language" },
        { status: 400 }
      )
    }

    // Delete content
    const deleted = deleteContent(category, language)

    if (!deleted) {
      return NextResponse.json(
        {
          error: "Content not found",
          category,
          language,
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Content deleted for ${category} (${language})`,
      category,
      language,
    })
  } catch (error) {
    console.error("Content DELETE error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
