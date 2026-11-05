import { draftMode, headers } from "next/headers"
import { notFound } from "next/navigation"
import type { Viewport } from "next"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { JsonLd } from "@/components/site/json-ld"
import { LanguageHint } from "@/components/site/language-hint"
import { getContent } from "@/lib/cms/content"
import { fontClasses } from "@/lib/fonts"
import { isLocale, LOCALES } from "@/lib/i18n"
import { siteGraph } from "@/lib/seo/jsonld"
import "../globals.css"

// Content lives in the database on the server, so pages render per request and
// edits show immediately, with no rebuild.
export const dynamic = "force-dynamic"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#191816" },
  ],
}

export const metadata = {
  icons: {
    icon: [
      { url: "/icon-light.svg", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark.svg", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.svg",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
}

// Runs before first paint so a saved light theme doesn't flash dark.
const themeScript = `try{if(localStorage.getItem("portfolio-theme")==="light"){var c=document.documentElement.classList;c.remove("dark");c.add("light")}}catch(e){}`

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const [ui, settings, requestHeaders, preview] = await Promise.all([
    getContent("ui", locale),
    getContent("settings", locale),
    headers(),
    draftMode(),
  ])

  return (
    <html
      lang={locale}
      className={`dark ${fontClasses}`}
      data-theme={requestHeaders.get("x-section") ?? "hub"}
      suppressHydrationWarning
    >
      <head>
        <script nonce={requestHeaders.get("x-nonce") ?? undefined} dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JsonLd data={siteGraph(settings, locale)} />
      </head>
      <body>
        <a href="#content" className="skip-link">
          {ui.skipToContent}
        </a>
        {preview.isEnabled && (
          <p className="site-gutter bg-foreground py-1 text-sm text-background">
            Preview: showing unpublished drafts.{" "}
            {/* A route handler, so a full page load is intended. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="underline" href="/api/preview-exit">
              Exit
            </a>
          </p>
        )}
        <LanguageHint text={ui.languageHint} action={ui.languageHintAction} dismiss={ui.dismiss} />
        <Header ui={ui} name={settings.fullName} />
        <main id="content">{children}</main>
        <Footer ui={ui} settings={settings} locale={locale} />
      </body>
    </html>
  )
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}
