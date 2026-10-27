"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { Save, X, RefreshCw, AlertCircle, Check } from "lucide-react"
import { cmsFieldConfigs, type CmsFieldConfig } from "@/lib/cms-fields"
import type { Category } from "@/lib/database"

interface ContentEditorProps {
  category: Category
  language: "en" | "fr"
  content: Record<string, unknown>
  onSave: (data: Record<string, unknown>) => Promise<void>
  onSync?: (targetLanguage: "en" | "fr") => Promise<void>
  isSyncing?: boolean
  lastSaved?: string
}

export function ContentEditor({
  category,
  language,
  content,
  onSave,
  onSync,
  isSyncing,
  lastSaved,
}: ContentEditorProps) {
  const [data, setData] = useState<Record<string, unknown>>(content)
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = useState<string | null>(null)

  const fields: CmsFieldConfig[] = cmsFieldConfigs[category] ?? []

  const dirtyCount = useMemo(() => {
    let n = 0
    for (const f of fields) {
      const a = typeof data[f.name] === "string" ? data[f.name] : ""
      const b = typeof content[f.name] === "string" ? content[f.name] : ""
      if (String(a) !== String(b)) n++
    }
    return n
  }, [data, content, fields])

  useEffect(() => {
    setData(content)
    setStatus("idle")
  }, [content, language])

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirtyCount > 0) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirtyCount])

  const handleChange = (field: string, value: string) => {
    setData((prev: Record<string, unknown>) => ({
      ...prev,
      [field]: value,
    }))
    setStatus("idle")
  }

  const handleSave = async () => {
    try {
      setIsLoading(true)
      setStatus("saving")
      setError(null)
      await onSave(data)
      setStatus("saved")
      setTimeout(() => setStatus("idle"), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save")
      setStatus("idle")
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setData(content)
    setStatus("idle")
    setError(null)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground capitalize">
            {category} - {language.toUpperCase()}
          </h1>
          {lastSaved && (
            <p className="text-xs text-muted-foreground mt-1">
              Last saved: {new Date(lastSaved).toLocaleString()}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {status === "saved" && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-green-500/10 text-green-600 px-3 py-1 rounded-lg text-xs"
            >
              <Check className="w-4 h-4" />
              Saved
            </motion.div>
          )}
          {dirtyCount > 0 && status !== "saved" && (
            <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 px-3 py-1 rounded-lg text-xs">
              {dirtyCount} unsaved
            </div>
          )}
          {status === "saving" && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="text-primary"
            >
              <RefreshCw className="w-4 h-4" />
            </motion.div>
          )}
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-600 text-sm"
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      <div className="space-y-4">
        {fields.map((field) => {
          const raw = data[field.name]
          const value = typeof raw === "string" ? raw : ""

          return (
            <div key={field.name} className="space-y-2">
              <label className="block text-sm font-medium text-foreground">
                {field.label}
                {field.maxLength && (
                  <span className="text-xs text-muted-foreground ml-2">
                    ({value.length}/{field.maxLength})
                  </span>
                )}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  value={value}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  maxLength={field.maxLength}
                  className="w-full px-4 py-2 rounded-lg border border-border/50 bg-background text-foreground placeholder-muted-foreground resize-none h-32 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              ) : (
                <input
                  type={field.type}
                  value={value}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  maxLength={field.maxLength}
                  className="w-full px-4 py-2 rounded-lg border border-border/50 bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              )}
            </div>
          )
        })}
      </div>

      <div className="flex gap-3 flex-wrap">
        <button
          type="button"
          onClick={handleSave}
          disabled={isLoading || dirtyCount === 0}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          <Save className="w-4 h-4" />
          Save
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={isLoading || dirtyCount === 0}
          className="flex items-center gap-2 px-4 py-2 border border-border/50 text-foreground rounded-lg hover:bg-foreground/5 transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
          Reset
        </button>

        {onSync && (
          <button
            type="button"
            onClick={() => onSync(language === "en" ? "fr" : "en")}
            disabled={isSyncing || isLoading}
            className="flex items-center gap-2 px-4 py-2 border border-border/50 text-foreground rounded-lg hover:bg-foreground/5 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
            Sync to {language === "en" ? "FR" : "EN"}
          </button>
        )}
      </div>
    </motion.div>
  )
}
