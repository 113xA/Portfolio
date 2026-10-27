"use client"

import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { ContentEditor } from "@/app/admin/ui/ContentEditor"
import { motion } from "framer-motion"
import type { Category } from "@/lib/database"
import { toast } from "sonner"

interface ContentData {
  [key: string]: unknown
}

function stripMeta(entry: Record<string, unknown>): ContentData {
  const { createdAt: _c, updatedAt: _u, lastTranslatedAt: _l, ...rest } = entry
  return rest
}

const META = new Set(["createdAt", "updatedAt", "lastTranslatedAt"])

export default function CategoryPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const category = params.category as Category
  const language = (searchParams.get("lang") || "en") as "en" | "fr"

  const [content, setContent] = useState<ContentData>({})
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const response = await fetch(
          `/api/admin/content?category=${encodeURIComponent(category)}&language=${encodeURIComponent(language)}`,
          { credentials: "same-origin" }
        )

        if (response.status === 401) {
          window.location.href = "/admin"
          return
        }

        if (!response.ok) {
          throw new Error("Failed to fetch content")
        }

        const data = await response.json()
        const raw = data.content
        if (raw && typeof raw === "object") {
          const o = raw as Record<string, unknown>
          setContent(stripMeta(o))
          setLastUpdatedAt(typeof o.updatedAt === "string" ? o.updatedAt : undefined)
        } else {
          setContent({})
          setLastUpdatedAt(undefined)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        setContent({})
      } finally {
        setIsLoading(false)
      }
    }

    fetchContent()
  }, [category, language])

  const handleSave = async (data: ContentData) => {
    const payload: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(data)) {
      if (k === "createdAt" || k === "updatedAt" || k === "lastTranslatedAt") continue
      payload[k] = v
    }

    const response = await fetch(
      `/api/admin/content?category=${encodeURIComponent(category)}&language=${encodeURIComponent(language)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      }
    )

    if (response.status === 401) {
      window.location.href = "/admin"
      throw new Error("Session expired")
    }

    if (!response.ok) {
      throw new Error("Failed to save content")
    }

    const result = await response.json()
    const saved = result.content
    if (saved && typeof saved === "object") {
      const o = saved as Record<string, unknown>
      setContent(stripMeta(o))
      setLastUpdatedAt(typeof o.updatedAt === "string" ? o.updatedAt : undefined)
    }
  }

  const handleSync = async (targetLanguage: "en" | "fr") => {
    try {
      setIsSyncing(true)

      const entries = Object.entries(content)
        .filter(([key]) => !key.startsWith("_") && !META.has(key))
        .map(([key, value]) => ({
          key,
          text: typeof value === "string" ? value : "",
        }))
        .filter((e) => e.text.trim().length > 0)

      if (entries.length === 0) {
        toast.error("No text content to translate — fill some fields first.")
        return
      }

      const translateResponse = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          entries,
          sourceLanguage: language === "en" ? "EN" : "FR",
          targetLanguage: targetLanguage === "en" ? "EN" : "FR",
          context: `Portfolio website content for ${category} section`,
        }),
      })

      if (translateResponse.status === 401) {
        window.location.href = "/admin"
        return
      }

      if (!translateResponse.ok) {
        const err = await translateResponse.json().catch(() => ({}))
        throw new Error(
          typeof err.error === "string" ? err.error : "Translation failed"
        )
      }

      const translated = (await translateResponse.json()) as {
        results?: { key: string; translated: string }[]
      }
      const results = translated.results ?? []

      const payload: Record<string, unknown> = {}
      for (const { key, translated: t } of results) {
        payload[key] = t
      }

      const saveRes = await fetch(
        `/api/admin/content?category=${encodeURIComponent(category)}&language=${encodeURIComponent(targetLanguage)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        }
      )

      if (saveRes.status === 401) {
        window.location.href = "/admin"
        return
      }

      if (!saveRes.ok) {
        throw new Error("Failed to save translated content")
      }

      const preview = results
        .filter((r) => r.translated && r.translated !== content[r.key])
        .slice(0, 5)
        .map((r) => `• ${r.key}`)
        .join("\n")

      toast.success(
        `Saved ${results.length} field(s) to ${targetLanguage.toUpperCase()}.`,
        {
          description:
            preview || "Open the other language tab to review and edit.",
          duration: 8000,
        }
      )

      if (targetLanguage === language) {
        const saveJson = await saveRes.json()
        const saved = saveJson.content
        if (saved && typeof saved === "object") {
          const o = saved as Record<string, unknown>
          setContent(stripMeta(o))
          setLastUpdatedAt(typeof o.updatedAt === "string" ? o.updatedAt : undefined)
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sync failed")
    } finally {
      setIsSyncing(false)
    }
  }

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center h-96"
      >
        <div className="text-center">
          <div className="inline-block p-3 rounded-lg bg-primary/10 mb-4">
            <div className="animate-spin">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          </div>
          <p className="text-muted-foreground">Loading content...</p>
        </div>
      </motion.div>
    )
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 rounded-lg border border-red-500/30 bg-red-500/5 text-red-600"
      >
        <p className="font-medium">Error loading content</p>
        <p className="text-sm mt-1">{error}</p>
      </motion.div>
    )
  }

  return (
    <ContentEditor
      category={category}
      language={language}
      content={content}
      onSave={handleSave}
      onSync={handleSync}
      isSyncing={isSyncing}
      lastSaved={lastUpdatedAt}
    />
  )
}
