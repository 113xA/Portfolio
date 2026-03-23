"use client"

import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { ContentEditor } from "@/app/admin/ui/ContentEditor"
import { motion } from "framer-motion"

type Category = "hub" | "opus" | "artist" | "studies" | "venture-lab" | "parcours"

interface ContentData {
  [key: string]: unknown
  createdAt?: string
  updatedAt?: string
  lastTranslatedAt?: string
}

const defaultContent: Record<Category, ContentData> = {
  hub: {
    heroTagline: "",
    heroSubtitle: "",
    hubSectionTitle: "",
    hubSectionBody: "",
    parcoursCtaLabel: "",
  },
  opus: {
    title: "",
    description: "",
  },
  artist: {
    title: "",
    bio: "",
  },
  studies: {
    title: "",
    description: "",
  },
  "venture-lab": {
    title: "",
    description: "",
  },
  parcours: {
    title: "",
    description: "",
  },
}

export default function CategoryPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const category = params.category as Category
  const language = (searchParams.get("lang") || "en") as "en" | "fr"

  const [content, setContent] = useState<ContentData>(defaultContent[category] || {})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const response = await fetch(
          `/api/admin/content?category=${category}&language=${language}`
        )

        if (!response.ok) {
          throw new Error("Failed to fetch content")
        }

        const data = await response.json()
        setContent(data.data || defaultContent[category])
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        setContent(defaultContent[category])
      } finally {
        setIsLoading(false)
      }
    }

    fetchContent()
  }, [category, language])

  const handleSave = async (data: ContentData) => {
    const response = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        language,
        data,
      }),
    })

    if (!response.ok) {
      throw new Error("Failed to save content")
    }

    const result = await response.json()
    setContent(result.data)
  }

  const handleSync = async (targetLanguage: "en" | "fr") => {
    try {
      setIsSyncing(true)

      // Get current content to translate
      const textToTranslate = Object.entries(content)
        .filter(([key]) => !key.startsWith("_") && key !== "createdAt" && key !== "updatedAt" && key !== "lastTranslatedAt")
        .map(([, value]) => (typeof value === "string" ? value : ""))
        .filter(Boolean)
        .join(" | ")

      if (!textToTranslate) {
        throw new Error("No content to translate")
      }

      // Call translation API
      const translateResponse = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToTranslate,
          sourceLanguage: language === "en" ? "EN" : "FR",
          targetLanguage: targetLanguage === "en" ? "EN" : "FR",
          context: `Portfolio website content for ${category} section`,
        }),
      })

      if (!translateResponse.ok) {
        throw new Error("Translation failed")
      }

      const translations = await translateResponse.json()

      // For now, show notification that manual review is needed
      alert(
        `Translation generated. Please review and save manually.\n\nNote: Feature for auto-applying translations will be added soon.`
      )
    } catch (err) {
      throw err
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
      lastSaved={content.updatedAt}
    />
  )
}
