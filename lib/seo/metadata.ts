import type { Metadata } from "next"
import { DEFAULT_LOCALE, LOCALES, localePath, type Locale } from "@/lib/i18n"
import { absoluteUrl } from "@/lib/site-config"

type PageSeo = {
  locale: Locale
  /** Locale-free path, such as /studies. */
  path: string
  title: string
  description: string
  /** Custom share image from the CMS. */
  shareImage?: string
  /** Key for the generated share image, such as studies or release/prison. */
  ogKey: string
  siteName: string
  twitterHandle?: string
}

export function pageMetadata(page: PageSeo): Metadata {
  const url = localePath(page.locale, page.path)
  const languages = Object.fromEntries(LOCALES.map((locale) => [locale, localePath(locale, page.path)]))
  const image = page.shareImage || `/og/${page.locale}/${page.ogKey}`

  return {
    metadataBase: new URL(absoluteUrl("/")),
    title: page.title,
    description: page.description,
    alternates: {
      canonical: url,
      languages: { ...languages, "x-default": localePath(DEFAULT_LOCALE, page.path) },
    },
    openGraph: {
      type: "website",
      url,
      title: page.title,
      description: page.description,
      siteName: page.siteName,
      locale: page.locale === "fr" ? "fr_BE" : "en_GB",
      alternateLocale: page.locale === "fr" ? "en_GB" : "fr_BE",
      images: [{ url: image, width: 1200, height: 630, alt: page.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [image],
      ...(page.twitterHandle ? { site: page.twitterHandle, creator: page.twitterHandle } : {}),
    },
  }
}
