import type { MetadataRoute } from "next"
import { DEFAULTS } from "@/content/defaults"
import type { DocumentId } from "@/content/schema"
import { getPublished, lastPublished } from "@/lib/cms/store"
import { localePath, LOCALES } from "@/lib/i18n"
import { absoluteUrl } from "@/lib/site-config"

export const dynamic = "force-dynamic"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<{ path: string; documents: DocumentId[] }> = [
    { path: "/", documents: ["home"] },
    { path: "/studies", documents: ["studies"] },
    { path: "/frog-tech", documents: ["frogTech"] },
    { path: "/parcours", documents: ["parcours"] },
    { path: "/axiom", documents: ["axiom", "releases"] },
    { path: "/axiom/press", documents: ["press"] },
  ]
  const { items } = (getPublished("releases") ?? DEFAULTS.releases) as { items: Array<{ slug: string }> }
  for (const { slug } of items) pages.push({ path: `/axiom/${slug}`, documents: ["releases"] })

  return pages.flatMap(({ path, documents }) => {
    const languages = Object.fromEntries(LOCALES.map((locale) => [locale, absoluteUrl(localePath(locale, path))]))
    return LOCALES.map((locale) => ({
      url: absoluteUrl(localePath(locale, path)),
      lastModified: lastPublished(documents),
      alternates: { languages },
    }))
  })
}
