import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ContactForm } from "@/components/site/contact-form"
import { CmsImage, Prose } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [home, settings] = await Promise.all([getContent("home", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/",
    title: home.seoTitle,
    description: home.seoDescription,
    shareImage: home.shareImage,
    ogKey: "home",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [home, ui] = await Promise.all([getContent("home", locale), getContent("ui", locale)])
  const path = (page: string) => localePath(locale, page)

  return (
    <div className="site-gutter">
      <section className="pt-16 pb-20 md:pt-28 md:pb-28">
        <h1 className="hub-name reveal">{home.name}</h1>
        <Prose text={home.intro} className="lede reveal mt-8 max-w-[38rem] md:mt-10" />
      </section>

      <section className="grid border-t border-border md:grid-cols-2">
        <div className="door reveal md:border-r md:border-border md:pr-10">
          <h2 className="door-title">{home.engineeringTitle}</h2>
          <Prose text={home.engineeringBody} className="mt-3 max-w-sm text-muted-foreground" />
          <ul className="mt-auto pt-10 text-lg">
            <li><Link className="row-link" href={path("/studies")}>{ui.navStudies}</Link></li>
            <li><Link className="row-link" href={path("/frog-tech")}>{ui.navFrogTech}</Link></li>
            <li><Link className="row-link" href={path("/parcours")}>{ui.navParcours}</Link></li>
          </ul>
        </div>
        <div className="door reveal border-t border-border md:border-t-0 md:pl-10" style={{ "--i": 1 } as React.CSSProperties}>
          <h2 className="door-title">{home.axiomTitle}</h2>
          <Prose text={home.axiomBody} className="mt-3 max-w-sm text-muted-foreground" />
          {home.axiomImage && (
            <Link href={path("/axiom")} className="mt-6 block overflow-hidden" tabIndex={-1} aria-hidden>
              <CmsImage src={home.axiomImage} alt="" width={1024} height={435} sizes="(min-width: 768px) 50vw, 100vw" className="door-image" />
            </Link>
          )}
          <ul className="mt-auto pt-6 text-lg">
            <li><Link className="row-link" href={path("/axiom")}>{ui.navAxiom}</Link></li>
            <li><Link className="row-link" href={path("/axiom/press")}>{ui.navPress}</Link></li>
          </ul>
        </div>
      </section>

      <section id="contact" className="grid scroll-mt-8 gap-8 border-t border-border pt-16 md:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="section-title">{home.contactTitle}</h2>
          <Prose text={home.contactBody} className="mt-3 max-w-xs text-muted-foreground" />
        </div>
        <div className="relative max-w-2xl">
          <ContactForm ui={ui} />
        </div>
      </section>
    </div>
  )
}
