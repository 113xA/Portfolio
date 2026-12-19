import '@fontsource-variable/host-grotesk'
import '@fontsource-variable/jetbrains-mono'
import '../globals.css'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Header } from '@/components/Header'
import { home, links, ui } from '@/content/site'
import { isLocale, locales } from '@/lib/i18n'
import styles from './layout.module.css'

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://verral.net'

// Runs before paint, so the page never flashes the wrong theme. The browser's
// setting wins (dark when it has none) and is followed live; the header button
// overrides it for the visit only.
const themeScript = `(function(){var d=document.documentElement,m=matchMedia('(prefers-color-scheme: light)');function own(){try{var t=sessionStorage.getItem('theme');return t==='light'||t==='dark'?t:null}catch(e){return null}}d.dataset.theme=own()||(m.matches?'light':'dark');m.addEventListener('change',function(){if(own())return;d.dataset.theme=m.matches?'light':'dark';dispatchEvent(new Event('themechange'))})})()`

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return {
    metadataBase: new URL(site),
    title: { default: home.title[locale], template: `%s · ${home.title[locale]}` },
    description: home.description[locale],
    alternates: { canonical: `/${locale}`, languages: { fr: '/fr', en: '/en', 'x-default': '/fr' } },
    openGraph: { type: 'website', siteName: 'verral.net', locale: locale === 'fr' ? 'fr_BE' : 'en_GB' },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">
          {ui.skip[locale]}
        </a>
        <Header
          locale={locale}
          labels={{
            ingenieur: ui.nav.ingenieur[locale],
            axiom: ui.nav.axiom[locale],
            contact: ui.nav.contact[locale],
            menu: ui.menu[locale],
            close: ui.close[locale],
            theme: ui.theme[locale],
          }}
        />
        <main id="main">{children}</main>
        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} Alexandre Verrechia</span>
          <span>{ui.footer[locale]}</span>
          <nav aria-label="Liens">
            <a href={links.github} rel="me noreferrer" target="_blank">
              GitHub
            </a>
            <a href={links.linkedin} rel="me noreferrer" target="_blank">
              LinkedIn
            </a>
            <a href={links.soundcloud} rel="me noreferrer" target="_blank">
              SoundCloud
            </a>
            <a href={links.instagram} rel="me noreferrer" target="_blank">
              Instagram
            </a>
          </nav>
        </footer>
      </body>
    </html>
  )
}
