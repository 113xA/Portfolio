import { notFound } from 'next/navigation'
import { Hero, type Chapter } from '@/components/hero/Hero'
import { home, ui } from '@/content/site'
import { isLocale } from '@/lib/i18n'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const chapters: [Chapter, Chapter] = [
    {
      href: `/${locale}/ingenieur`,
      n: '01',
      title: ui.nav.ingenieur[locale],
      sub: home.doors.ingenieur[locale],
      cta: ui.enter[locale],
      world: 'ingenieur',
    },
    { href: `/${locale}/axiom`, n: '02', title: 'Axiom', sub: home.doors.axiom[locale], cta: ui.enter[locale], world: 'axiom' },
  ]
  return <Hero name={home.title[locale]} scrollLabel={ui.scroll[locale]} hint={ui.heroHint[locale]} loading={ui.loading[locale]} chapters={chapters} />
}
