import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/site-config"

export const dynamic = "force-dynamic"

// Explicitly welcome the crawlers behind AI search, so this site can be found and cited.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
]

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/api/"]
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: AI_CRAWLERS, allow: "/", disallow },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
