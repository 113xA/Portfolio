import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Scramble } from '@/components/Scramble'
import { Slices } from '@/components/slices/Slices'
import { links, thanks } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import styles from './merci.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: thanks.title[locale].replace('.', ''), description: thanks.text[locale], robots: { index: false, follow: true } }
}

export default async function Merci({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <section className={styles.page}>
      <Slices className={styles.slices} />
      <div className={styles.text}>
        <p className="label">02 · Booking</p>
        <Scramble as="h1" text={thanks.title[locale]} glyphs="hard" className={styles.title} onView />
        <p className={styles.lede}>{thanks.text[locale]}</p>
        <p className={styles.fallback}>
          {thanks.fallback[locale]} <a href={`mailto:${links.email}`}>{links.email}</a>
        </p>
        <Link href={`/${locale}/axiom`} className={styles.back}>
          ← {thanks.back[locale]}
        </Link>
      </div>
    </section>
  )
}
