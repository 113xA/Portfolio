import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/site-config"

export const dynamic = "force-static"

const PUBLIC_PATHS: { path: string; changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"]; priority: number }[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/frog-tech", changeFrequency: "monthly", priority: 0.9 },
  { path: "/artist", changeFrequency: "monthly", priority: 0.9 },
  { path: "/studies", changeFrequency: "monthly", priority: 0.85 },
  { path: "/venture-lab", changeFrequency: "monthly", priority: 0.85 },
  { path: "/parcours", changeFrequency: "monthly", priority: 0.8 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl()
  const origin = base.replace(/\/$/, "")

  return PUBLIC_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: path === "" ? `${origin}/` : `${origin}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }))
}
