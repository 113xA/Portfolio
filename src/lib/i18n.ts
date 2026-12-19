export const locales = ['fr', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'fr'

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value)
}

/**
 * Picks the visitor's language from an Accept-Language header.
 * French wins ties, because the site is written in French first.
 */
export function negotiateLocale(header: string | null | undefined): Locale {
  if (!header) return defaultLocale
  const ranked = header
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';')
      const q = params.find((p) => p.trim().startsWith('q='))
      const weight = q ? Number.parseFloat(q.trim().slice(2)) : 1
      return { lang: tag.toLowerCase().split('-')[0], weight: Number.isNaN(weight) ? 0 : weight, index }
    })
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index)
  const hit = ranked.find((entry) => isLocale(entry.lang))
  return hit ? (hit.lang as Locale) : defaultLocale
}

// Countries and territories where French is the main language of daily life.
const FRENCH_COUNTRIES = new Set(
  'FR BE LU MC RE GP MQ GF YT NC PF PM BL MF WF SN CI CM CD CG BJ BF ML NE TG GA GN MG TD CF DJ KM HT'.split(' '),
)

/**
 * Picks the visitor's language from where they are: French in a French-speaking
 * country, English elsewhere. Without a known country, falls back to the
 * browser's languages.
 */
export function localeFromVisitor(country: string | null | undefined, acceptLanguage: string | null | undefined): Locale {
  const code = country?.trim().toUpperCase()
  if (code && /^[A-Z]{2}$/.test(code)) return FRENCH_COUNTRIES.has(code) ? 'fr' : 'en'
  return negotiateLocale(acceptLanguage)
}

/** Swaps the locale prefix of a path, keeping the rest. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split('/')
  if (isLocale(parts[1])) parts[1] = to
  else parts.splice(1, 0, to)
  const out = parts.join('/')
  return out.endsWith('/') && out.length > 1 ? out.slice(0, -1) : out
}
