"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { localePath, splitLocale } from "@/lib/i18n"

const KEY = "portfolio-language-hint"

/** Suggests French to French browsers on an English page. Never redirects. */
export function LanguageHint({ text, action, dismiss }: { text: string; action: string; dismiss: string }) {
  const pathname = usePathname()
  const { locale, path } = splitLocale(pathname)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = localStorage.getItem(KEY) === "1"
    } catch {
      // Without storage the hint can simply reappear.
    }
    const show = locale === "en" && !dismissed && navigator.language.toLowerCase().startsWith("fr")
    // Depends on browser-only values, so it can't be known during server rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(show)
  }, [locale])

  if (!visible) return null

  return (
    <div role="region" aria-label={text} className="site-gutter flex flex-wrap items-baseline gap-x-4 border-b border-border py-2 text-sm">
      <p>{text}</p>
      <a href={localePath("fr", path)} hrefLang="fr" className="text-link">
        {action}
      </a>
      <button
        type="button"
        className="text-link ml-auto"
        onClick={() => {
          setVisible(false)
          try {
            localStorage.setItem(KEY, "1")
          } catch {
            // Nothing to do.
          }
        }}
      >
        {dismiss}
      </button>
    </div>
  )
}
