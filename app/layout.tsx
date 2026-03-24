import type { Metadata, Viewport } from 'next'
import { Inter, Space_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/contexts/theme-context'
import { LanguageProvider } from '@/contexts/language-context'
import { AnimationsProvider } from '@/contexts/animations-context'
import { PortfolioShell } from '@/components/portfolio-shell'
import { getSiteUrl } from '@/lib/site-config'
import './globals.css'

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
})

const siteUrl = getSiteUrl()

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Verrechia Alexandre",
      url: siteUrl,
      jobTitle: "Engineering student & co-founder",
      sameAs: [
        "https://www.linkedin.com/in/verrechia-alexandre/",
        "https://github.com/113xA",
      ],
      alumniOf: {
        "@type": "EducationalOrganization",
        name: "Université de Liège",
        sameAs: "https://www.uliege.be/",
      },
      worksFor: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "OPUS",
      description:
        "AI-driven web design studio for complex, high-end web applications.",
      url: `${siteUrl.replace(/\/$/, "")}/opus`,
      founder: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Verrechia Alexandre — Portfolio",
      description:
        "Engineering student at ULiège, co-founder of OPUS, and music producer 113xA — portfolio, studio, and projects.",
      publisher: { "@id": `${siteUrl}/#person` },
      inLanguage: ["en", "fr"],
    },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Verrechia Alexandre | Engineering student & OPUS co-founder",
    template: "%s | Verrechia Alexandre",
  },
  description:
    "Verrechia Alexandre — engineering student at ULiège, co-founder of OPUS (AI-driven web studio), and rawstyle producer 113xA.",
  applicationName: "Verrechia Alexandre Portfolio",
  keywords: [
    "Verrechia Alexandre",
    "Alexandre Verrechia",
    "ULiège",
    "engineering student",
    "OPUS",
    "web design studio",
    "113xA",
    "rawstyle",
    "Venture Lab",
    "Belgium",
  ],
  authors: [{ name: "Verrechia Alexandre", url: siteUrl }],
  creator: "Verrechia Alexandre",
  category: "technology",
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["fr_BE"],
    title:
      "Verrechia Alexandre | Engineering student & OPUS co-founder",
    description:
      "Portfolio: engineering at ULiège, OPUS web studio, Venture Lab, and 113xA music.",
    url: "/",
    siteName: "Verrechia Alexandre",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Verrechia Alexandre | Engineering student & OPUS co-founder",
    description:
      "Portfolio: engineering at ULiège, OPUS web studio, Venture Lab, and 113xA music.",
    site: "@verrechiaalex",
    creator: "@verrechiaalex",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className="dark"
      data-theme="hub"
      data-animate="on"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="/__nextjs_font" crossOrigin="" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${inter.variable} ${spaceMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <LanguageProvider>
            <AnimationsProvider>
              <PortfolioShell>
                {children}
              </PortfolioShell>
            </AnimationsProvider>
          </LanguageProvider>
        </ThemeProvider>
        {/* Vercel Web Analytics — https://vercel.com/docs/analytics/quickstart */}
        <Analytics />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html:
              "try{document.querySelectorAll('[data-cursor-ref]').forEach(function(e){e.removeAttribute('data-cursor-ref');});}catch(e){}",
          }}
        />
      </body>
    </html>
  )
}
