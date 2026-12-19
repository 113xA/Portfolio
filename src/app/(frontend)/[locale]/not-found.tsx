'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ui } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import styles from './page.module.css'

export default function NotFound() {
  const params = useParams<{ locale: string }>()
  const locale = isLocale(params?.locale) ? params.locale : 'fr'
  return (
    <section className={styles.lost}>
      <p className="label">404</p>
      <h1>{ui.notFound[locale]}</h1>
      <Link href={`/${locale}`}>{ui.backHome[locale]} →</Link>
    </section>
  )
}
