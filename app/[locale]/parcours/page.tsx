import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JsonLd } from "@/components/site/json-ld"
import { Prose, SmartLink } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"
import { breadcrumbGraph } from "@/lib/seo/jsonld"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, settings] = await Promise.all([getContent("parcours", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/parcours",
    title: page.seoTitle,
    description: page.seoDescription,
    shareImage: page.shareImage,
    ogKey: "parcours",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function ParcoursPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [page, ui] = await Promise.all([getContent("parcours", locale), getContent("ui", locale)])

  return (
    <div className="site-gutter">
      <JsonLd data={breadcrumbGraph([{ name: ui.navHome, path: "/" }, { name: ui.navParcours, path: "/parcours" }], locale)} />
      <header className="page-header">
        <h1 className="page-title reveal">{page.title}</h1>
        <Prose text={page.intro} className="lede reveal mt-6 max-w-[38rem]" />
      </header>

      <section className="border-t border-border py-12">
        <h2 className="section-title">{page.experienceHeading}</h2>
        <ol className="timeline mt-8">
          {page.experience.map((item) => (
            <li key={`${item.organization}-${item.role}`} className="timeline-item">
              <p className="timeline-period">{item.period}</p>
              <div>
                <h3 className="font-display text-2xl">
                  {item.href ? (
                    <SmartLink className="text-link" href={item.href.startsWith("/") ? localePath(locale, item.href) : item.href}>
                      {item.organization}
                    </SmartLink>
                  ) : (
                    item.organization
                  )}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {item.role}
                  {item.location && ` · ${item.location}`}
                </p>
                <Prose text={item.body} className="mt-2 max-w-2xl" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border py-12">
        <h2 className="section-title">{page.educationHeading}</h2>
        <ol className="timeline mt-8">
          {page.education.map((item) => (
            <li key={item.school} className="timeline-item">
              <p className="timeline-period">{item.period}</p>
              <div>
                <h3 className="font-display text-2xl">{item.school}</h3>
                <p className="text-sm text-muted-foreground">{item.degree}</p>
                <Prose text={item.body} className="mt-2 max-w-2xl" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {page.skills.length > 0 && (
        <section className="border-t border-border pt-12">
          <h2 className="section-title">{page.skillsHeading}</h2>
          <p className="mt-4 max-w-2xl text-lg">{page.skills.join(", ")}</p>
        </section>
      )}
    </div>
  )
}
