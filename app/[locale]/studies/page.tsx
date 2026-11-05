import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Figure } from "@/components/figures/figure"
import { Packet } from "@/components/figures/packet"
import { Regression } from "@/components/figures/regression"
import { JsonLd } from "@/components/site/json-ld"
import { CmsImage, Prose, SmartLink } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale } from "@/lib/i18n"
import { breadcrumbGraph } from "@/lib/seo/jsonld"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, settings] = await Promise.all([getContent("studies", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/studies",
    title: page.seoTitle,
    description: page.seoDescription,
    shareImage: page.shareImage,
    ogKey: "studies",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function StudiesPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [page, ui, figures] = await Promise.all([
    getContent("studies", locale),
    getContent("ui", locale),
    getContent("figures", locale),
  ])

  return (
    <div className="site-gutter">
      <JsonLd data={breadcrumbGraph([{ name: ui.navHome, path: "/" }, { name: ui.navStudies, path: "/studies" }], locale)} />
      <header className="page-header">
        <h1 className="page-title reveal">{page.title}</h1>
        <Prose text={page.intro} className="lede reveal mt-6 max-w-[40rem]" />
      </header>

      <section>
        <h2 className="margin-label mb-2 border-t border-border pt-6">{page.optionsHeading}</h2>
        {page.options.map((option) => (
          <article key={option.title} className="option">
            <div>
              <h3 className="title-l">{option.title}</h3>
              <Prose text={option.body} className="mt-3 max-w-md text-muted-foreground" />
            </div>
            {option.figure === "regression" && (
              <Figure name="regression" caption={figures.regressionCaption}>
                <Regression alt={figures.regressionAlt} />
              </Figure>
            )}
            {option.figure === "packet" && (
              <Figure name="packet" caption={figures.packetCaption}>
                <Packet alt={figures.packetAlt} />
              </Figure>
            )}
          </article>
        ))}
      </section>

      <section className="margin-grid">
        <h2 className="margin-label">{page.foundationsHeading}</h2>
        <div className="grid gap-8 sm:grid-cols-3">
          {page.foundations.map((group) => (
            <div key={group.title}>
              <h3 className="entry-title">{group.title}</h3>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {page.projects.length > 0 && (
        <section className="margin-grid">
          <h2 className="margin-label">{page.projectsHeading}</h2>
          <div className="divide-y divide-border border-y border-border">
            {page.projects.map((project) => (
              <article key={project.title} className="py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <h3 className="title-m">{project.title}</h3>
                  {project.year && <span className="text-sm text-muted-foreground">{project.year}</span>}
                </div>
                <Prose text={project.summary} className="mt-2 max-w-2xl text-muted-foreground" />
                {project.image && (
                  <CmsImage src={project.image} alt="" width={1200} height={675} sizes="(min-width: 768px) 60vw, 100vw" className="mt-4 h-auto w-full" />
                )}
                {project.stack.length > 0 && <p className="mt-3 text-sm text-muted-foreground">{project.stack.join(", ")}</p>}
                <p className="mt-3 flex gap-5 text-sm">
                  {project.url && <SmartLink className="text-link" href={project.url}>{ui.linkVisit}</SmartLink>}
                  {project.repository && <SmartLink className="text-link" href={project.repository}>{ui.linkSource}</SmartLink>}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
