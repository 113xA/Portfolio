import type { Metadata, Viewport } from 'next'
import { Inter, Space_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/contexts/theme-context'
import { LanguageProvider } from '@/contexts/language-context'
import { PortfolioShell } from '@/components/portfolio-shell'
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

export const metadata: Metadata = {
  title: 'Verrechia Alexandre | Engineering Student & OPUS Co‑founder',
  description:
    'Verrechia Alexandre — 19-year-old engineering student at ULiège and co-founder of OPUS, an AI-driven web design studio building complex, high-end web applications.',
  keywords: [
    'Verrechia Alexandre',
    'Verrechia',
    'Alexandre Verrechia',
    'ULiège engineering',
    'Venture Lab',
    'OPUS',
    'AI web design',
    'AI-driven web applications',
    'web design agency',
  ],
  authors: [{ name: 'Verrechia Alexandre' }],
  creator: 'Verrechia Alexandre',
  generator: 'v0.app',
  openGraph: {
    title: 'Verrechia Alexandre | Engineering Student & OPUS Co‑founder',
    description:
      'Portfolio of Verrechia Alexandre, 19-year-old engineering student at ULiège and co-founder of OPUS, an AI-driven web design agency for complex web apps.',
    url: 'https://verrechia-portfolio.example', // replace with your real domain when deployed
    siteName: 'Verrechia Alexandre Portfolio',
  },
  icons: {
    icon: [
      { url: '/icon-light.svg', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark.svg', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.svg',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" data-theme="hub" suppressHydrationWarning>
      <body className={`${inter.variable} ${spaceMono.variable} font-sans antialiased`}>
        <ThemeProvider>
          <LanguageProvider>
            <PortfolioShell>
              {children}
            </PortfolioShell>
          </LanguageProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
