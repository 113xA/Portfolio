import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/legal/LegalPage'
import { legal } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import { shareMeta } from '@/lib/meta'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return {
    title: legal.title[locale],
    description: legal.description[locale],
    alternates: { canonical: `/${locale}/mentions-legales`, languages: { fr: '/fr/mentions-legales', en: '/en/mentions-legales' } },
    ...shareMeta(locale, '/mentions-legales', legal.title[locale], legal.description[locale]),
  }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <LegalPage locale={locale} n={locale === 'fr' ? 'Légal' : 'Legal'} title={legal.title[locale]}  sections={legal.sections} />
}
