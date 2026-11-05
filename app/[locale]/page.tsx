import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Figure } from "@/components/figures/figure"
import { Kick } from "@/components/figures/kick"
import { Orbital } from "@/components/figures/orbital"
import { Packet } from "@/components/figures/packet"
import { ContactForm } from "@/components/site/contact-form"
import { Prose } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, settings] = await Promise.all([getContent("home", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/",
    title: page.seoTitle,
    description: page.seoDescription,
    shareImage: page.shareImage,
    ogKey: "home",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [home, ui, figures] = await Promise.all([
    getContent("home", locale),
    getContent("ui", locale),
    getContent("figures", locale),
  ])
  const path = (page: string) => localePath(locale, page)

  return (
    <div className="site-gutter">
      <section className="hero">
        <div className="hero-text">
          <h1 className="hub-name reveal">{home.name}</h1>
          <Prose text={home.intro} className="lede reveal mt-8 max-w-[34rem]" />
        </div>
        <Figure name="orbital" caption={figures.orbitalCaption} className="hero-figure">
          <Orbital alt={figures.orbitalAlt} />
        </Figure>
      </section>

      <section className="doors">
        <div className="door">
          <h2 className="title-l">{home.engineeringTitle}</h2>
          <Prose text={home.engineeringBody} className="mt-3 max-w-sm text-muted-foreground" />
          <div aria-hidden className="door-figure">
            <Packet alt="" compact />
          </div>
          <ul className="mt-auto text-lg">
            <li><Link className="row-link" href={path("/studies")}>{ui.navStudies}</Link></li>
            <li><Link className="row-link" href={path("/frog-tech")}>{ui.navFrogTech}</Link></li>
            <li><Link className="row-link" href={path("/parcours")}>{ui.navParcours}</Link></li>
          </ul>
        </div>
        <div className="door">
          <h2 className="title-l">{home.axiomTitle}</h2>
          <Prose text={home.axiomBody} className="mt-3 max-w-sm text-muted-foreground" />
          <div aria-hidden className="door-figure">
            <Kick alt="" compact />
          </div>
          <ul className="mt-auto text-lg">
            <li><Link className="row-link" href={path("/axiom")}>{ui.navAxiom}</Link></li>
            <li><Link className="row-link" href={path("/axiom/press")}>{ui.navPress}</Link></li>
          </ul>
        </div>
      </section>

      <section id="contact" className="margin-grid mt-24 scroll-mt-8">
        <div>
          <h2 className="title-m">{home.contactTitle}</h2>
          <Prose text={home.contactBody} className="mt-3 max-w-xs text-muted-foreground" />
        </div>
        <div className="relative max-w-2xl">
          <ContactForm ui={ui} />
        </div>
      </section>
    </div>
  )
}
