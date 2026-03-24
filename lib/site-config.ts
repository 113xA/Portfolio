/**
 * Canonical site origin for metadata, OG tags, sitemap, and JSON-LD.
 * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://yoursite.com).
 */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "")
  if (fromEnv) return fromEnv
  if (process.env.VERCEL_URL) {
    const host = process.env.VERCEL_URL.replace(/^https?:\/\//, "").replace(/\/$/, "")
    return `https://${host}`
  }
  return "http://localhost:3000"
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl()
  if (!path || path === "/") return base.endsWith("/") ? base.slice(0, -1) || base : base
  const p = path.startsWith("/") ? path : `/${path}`
  return `${base.replace(/\/$/, "")}${p}`
}
