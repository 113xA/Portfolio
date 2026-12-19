import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/legal/LegalPage'
import { privacy } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import { shareMeta } from '@/lib/meta'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return {
    title: privacy.title[locale],
    description: privacy.description[locale],
    alternates: { canonical: `/${locale}/confidentialite`, languages: { fr: '/fr/confidentialite', en: '/en/confidentialite' } },
    ...shareMeta(locale, '/confidentialite', privacy.title[locale], privacy.description[locale]),
  }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <LegalPage locale={locale} n={locale === 'fr' ? 'Données' : 'Data'} title={privacy.title[locale]} updated={privacy.updated[locale]} sections={privacy.sections} />
}
