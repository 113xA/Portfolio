'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Scramble } from '@/components/Scramble'
import { Slices } from '@/components/slices/Slices'
import { ui } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import styles from './page.module.css'

export default function NotFound() {
  const params = useParams<{ locale: string }>()
  const locale = isLocale(params?.locale) ? params.locale : 'fr'
  return (
    <section className={styles.lost}>
      <Slices className={styles.broken} />
      <div className={styles.text}>
        <Scramble as="p" text="404" glyphs="hard" className={styles.code} onView />
        <h1>{ui.notFound[locale]}</h1>
        <p className={styles.sub}>{ui.notFoundText[locale]}</p>
        <nav className={styles.ways} aria-label={ui.notFound[locale]}>
          <Link href={`/${locale}`}>
            <span>00</span> {ui.backHome[locale]} →
          </Link>
          <Link href={`/${locale}/ingenieur`}>
            <span>01</span> {ui.nav.ingenieur[locale]} →
          </Link>
          <Link href={`/${locale}/axiom`}>
            <span>02</span> Axiom →
          </Link>
        </nav>
      </div>
    </section>
  )
}
