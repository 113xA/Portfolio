import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/site-config"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  const site = getSiteUrl().replace(/\/$/, "")
  let host: string | undefined
  try {
    host = new URL(site).host
  } catch {
    host = undefined
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: `${site}/sitemap.xml`,
    ...(host ? { host } : {}),
  }
}
