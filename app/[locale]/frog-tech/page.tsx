import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Figure } from "@/components/figures/figure"
import { Network } from "@/components/figures/network"
import { JsonLd } from "@/components/site/json-ld"
import { Prose, SmartLink } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale } from "@/lib/i18n"
import { breadcrumbGraph } from "@/lib/seo/jsonld"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, settings] = await Promise.all([getContent("frogTech", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/frog-tech",
    title: page.seoTitle,
    description: page.seoDescription,
    shareImage: page.shareImage,
    ogKey: "frog-tech",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function FrogTechPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [page, ui, figures] = await Promise.all([
    getContent("frogTech", locale),
    getContent("ui", locale),
    getContent("figures", locale),
  ])

  return (
    <div className="site-gutter">
      <JsonLd data={breadcrumbGraph([{ name: ui.navHome, path: "/" }, { name: ui.navFrogTech, path: "/frog-tech" }], locale)} />
      <header className="page-header">
        <h1 className="page-title reveal">{page.title}</h1>
        <Prose text={page.intro} className="lede reveal mt-6 max-w-[42rem]" />
        {page.siteUrl && (
          <p className="reveal mt-6">
            <SmartLink className="text-link" href={page.siteUrl}>{page.siteLabel}</SmartLink>
          </p>
        )}
      </header>

      <section className="option border-t border-border">
        <div>
        <h2 className="title-l">{page.roleHeading}</h2>
        <Prose text={page.roleBody} className="mt-3 max-w-md text-lg" />
        {page.myWork.length > 0 && (
          <ul className="mt-8 grid gap-6">
            {page.myWork.map((work) => (
              <li key={work.title}>
                <h3 className="entry-title">
                  {work.url ? <SmartLink className="text-link" href={work.url}>{work.title}</SmartLink> : work.title}
                </h3>
                <Prose text={work.summary} className="mt-1 text-muted-foreground" />
              </li>
            ))}
          </ul>
        )}
        </div>
        <Figure name="network" caption={figures.networkCaption}>
          <Network alt={figures.networkAlt} labels={figures.networkLabels} />
        </Figure>
      </section>

      <section className="border-t border-border py-12">
        <h2 className="margin-label">{page.servicesHeading}</h2>
        <dl className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2">
          {page.services.map((service) => (
            <div key={service.title}>
              <dt className="entry-title">{service.title}</dt>
              <dd className="mt-1 text-muted-foreground">{service.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {page.organizationProjects.length > 0 && (
        <section className="border-t border-border pt-12">
          <h2 className="margin-label">{page.organizationHeading}</h2>
          <Prose text={page.organizationNote} className="mt-2 text-sm text-muted-foreground" />
          <ul className="mt-6">
            {page.organizationProjects.map((project) => (
              <li key={project.title}>
                <SmartLink className="row-link" href={project.url}>
                  <span>{project.title}</span>
                  <span className="text-sm text-muted-foreground">{project.category}</span>
                </SmartLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
