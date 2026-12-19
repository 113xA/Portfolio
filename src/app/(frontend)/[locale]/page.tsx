import { notFound } from 'next/navigation'
import { Hero, type Door } from '@/components/hero/Hero'
import { home, ui } from '@/content/site'
import { isLocale } from '@/lib/i18n'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const doors: Door[] = [
    { href: `/${locale}/ingenieur`, n: '01', title: ui.nav.ingenieur[locale], sub: home.doors.ingenieur[locale], world: 'ingenieur' },
    { href: `/${locale}/axiom`, n: '02', title: 'Axiom', sub: home.doors.axiom[locale], world: 'axiom' },
  ]
  return <Hero name={home.title[locale]} hint={ui.heroHint[locale]} doors={doors} />
}
