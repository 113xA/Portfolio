"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"
import { motion } from "framer-motion"
import { Globe } from "lucide-react"

export function LanguageSwitcher() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentLang = (searchParams.get("lang") || "en") as "en" | "fr"

  const toggleLanguage = useCallback(() => {
    const newLang = currentLang === "en" ? "fr" : "en"
    const params = new URLSearchParams(searchParams)
    params.set("lang", newLang)
    router.push(`?${params.toString()}`)
  }, [currentLang, router, searchParams])

  return (
    <motion.button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border/50 bg-background hover:bg-foreground/5 transition-colors"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Globe className="w-4 h-4 text-muted-foreground" />
      <span className="text-sm font-medium">{currentLang.toUpperCase()}</span>
    </motion.button>
  )
}
