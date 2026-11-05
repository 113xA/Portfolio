/** Canonical origin for metadata and the sitemap. Set NEXT_PUBLIC_SITE_URL in production. */
export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || "http://localhost:3000"
}

export function absoluteUrl(path: string): string {
  return /^https?:\/\//.test(path) ? path : `${getSiteUrl()}${path === "/" ? "" : path}`
}
