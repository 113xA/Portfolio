export const LOCALES = ["en", "fr"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "en"

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** Public address of a page: English has no prefix, French lives under /fr. */
export function localePath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path
  return locale === DEFAULT_LOCALE ? clean || "/" : `/${locale}${clean}`
}

/** Turns a public address into its locale and locale-free path. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    return { locale: "fr", path: pathname.slice(3) || "/" }
  }
  return { locale: DEFAULT_LOCALE, path: pathname }
}
