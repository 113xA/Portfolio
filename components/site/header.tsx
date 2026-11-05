"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useRef } from "react"
import type { UiContent } from "@/content/types"
import { localePath, splitLocale } from "@/lib/i18n"

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

function sectionFor(path: string): string {
  if (path.startsWith("/frog-tech")) return "frogtech"
  if (path.startsWith("/studies")) return "studies"
  if (path.startsWith("/parcours")) return "parcours"
  if (path.startsWith("/axiom")) return "axiom"
  return "hub"
}

function normalize(pathname: string) {
  // On the server the pathname can still carry the internal /en prefix.
  const clean = pathname === "/en" ? "/" : pathname.startsWith("/en/") ? pathname.slice(3) : pathname
  return splitLocale(clean)
}

export function Header({ ui, name }: { ui: UiContent; name: string }) {
  const { locale, path } = normalize(usePathname())
  const list = useRef<HTMLUListElement>(null)
  const indicator = useRef<HTMLSpanElement>(null)

  const items = [
    { href: "/studies", label: ui.navStudies },
    { href: "/frog-tech", label: ui.navFrogTech },
    { href: "/parcours", label: ui.navParcours },
    { href: "/axiom", label: ui.navAxiom },
  ]

  // Keeps the page's colours in step after client-side navigation, and slides the
  // marker under the current link.
  useIsomorphicLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", sectionFor(path))
    const active = list.current?.querySelector<HTMLElement>('[aria-current="page"]')
    const marker = indicator.current
    if (!marker) return
    if (active) {
      // Only slide between links: on first load the marker just appears in place.
      marker.style.transition = marker.style.opacity === "1" ? "" : "none"
      marker.style.opacity = "1"
      marker.style.width = `${active.offsetWidth}px`
      marker.style.transform = `translateX(${active.offsetLeft}px)`
    } else {
      marker.style.opacity = "0"
    }
  }, [path])

  const otherLocale = locale === "en" ? "fr" : "en"

  function toggleTheme() {
    const root = document.documentElement
    const next = root.classList.contains("light") ? "dark" : "light"
    root.classList.remove("light", "dark")
    root.classList.add(next)
    try {
      localStorage.setItem("portfolio-theme", next)
    } catch {
      // Private browsing: the choice just won't persist.
    }
  }

  return (
    <header className="site-gutter flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pt-6 pb-4">
      <Link href={localePath(locale, "/")} className="font-display text-lg tracking-tight">
        {name}
      </Link>
      <nav aria-label="Main" className="order-3 w-full overflow-x-auto sm:order-none sm:w-auto">
        <ul ref={list} className="relative flex gap-5 whitespace-nowrap pb-1 text-sm">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={localePath(locale, item.href)}
                aria-current={path === item.href || path.startsWith(`${item.href}/`) ? "page" : undefined}
                className="nav-link"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <span ref={indicator} aria-hidden className="nav-marker" />
        </ul>
      </nav>
      <div className="flex items-baseline gap-4 text-sm">
        {/* A full page load, so the new language's <html lang> and metadata are all fresh. */}
        <a
          href={localePath(otherLocale, path)}
          hrefLang={otherLocale}
          lang={otherLocale}
          aria-label={ui.switchLanguage}
          className="nav-link uppercase"
        >
          {otherLocale}
        </a>
        <button type="button" onClick={toggleTheme} aria-label={ui.switchTheme} className="nav-link">
          <span aria-hidden className="theme-glyph" />
        </button>
      </div>
    </header>
  )
}
