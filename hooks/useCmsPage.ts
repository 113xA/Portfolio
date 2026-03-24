"use client"

import { useCallback, useEffect, useState } from "react"
import { useLanguage } from "@/contexts/language-context"
import type { Category } from "@/lib/database"

/**
 * Loads CMS strings for a page category from SQLite via `/api/cms`.
 * When the DB has no row or empty values, `cms(key, fallback)` returns `fallback`.
 */
export function useCmsPage(category: Category) {
  const { language } = useLanguage()
  const [fields, setFields] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false
    const url = `/api/cms?category=${encodeURIComponent(category)}&language=${encodeURIComponent(language)}`
    fetch(url)
      .then((r) => r.json())
      .then((d: { fields?: Record<string, unknown> }) => {
        if (cancelled) return
        const raw = d.fields ?? {}
        const next: Record<string, string> = {}
        for (const [k, v] of Object.entries(raw)) {
          if (typeof v === "string" && v.trim() !== "") next[k] = v
        }
        setFields(next)
      })
      .catch(() => {
        if (!cancelled) setFields({})
      })
    return () => {
      cancelled = true
    }
  }, [category, language])

  return useCallback(
    (key: string, fallback: string) => {
      const v = fields[key]
      return v !== undefined && v !== "" ? v : fallback
    },
    [fields]
  )
}
