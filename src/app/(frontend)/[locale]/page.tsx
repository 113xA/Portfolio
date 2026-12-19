import Link from 'next/link'
import { Hero } from '@/components/hero/Hero'
import { Scramble } from '@/components/Scramble'
import { home, ui } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import { notFound } from 'next/navigation'
import styles from './page.module.css'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const doors = [
    { href: `/${locale}/ingenieur`, n: '01', title: ui.nav.ingenieur[locale], sub: home.doors.ingenieur[locale], glyphs: 'math' as const },
    { href: `/${locale}/axiom`, n: '02', title: 'Axiom', sub: home.doors.axiom[locale], glyphs: 'hard' as const },
  ]
  return (
    <>
      <Hero name={home.title[locale]} scrollLabel={ui.scroll[locale]} hint={ui.heroHint[locale]} />
      <nav className={styles.doors} aria-label={locale === 'fr' ? 'Les deux univers' : 'The two worlds'}>
        {doors.map((d) => (
          <Link key={d.href} href={d.href} className={styles.door} data-world={d.glyphs}>
            <span className="label">{d.n}</span>
            <Scramble text={d.title} glyphs={d.glyphs} className={styles.doorTitle} onView />
            <span className={styles.doorSub}>{d.sub}</span>
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        ))}
      </nav>
    </>
  )
}
