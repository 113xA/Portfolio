import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Figure } from "@/components/figures/figure"
import { Timeline, type Segment } from "@/components/figures/timeline"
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

function toSegment(label: string, startYear: string, endYear: string, now: number): Segment | null {
  const start = Number.parseInt(startYear, 10)
  if (!Number.isFinite(start)) return null
  // A "?" means it ended but the year isn't set: drawn as a short dashed bar.
  if (endYear.trim() === "?") return { label, start, end: start + 1, open: true }
  const end = Number.parseInt(endYear, 10)
  return { label, start, end: Number.isFinite(end) ? end : now, open: false }
}

export default async function ParcoursPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [page, ui, figures] = await Promise.all([
    getContent("parcours", locale),
    getContent("ui", locale),
    getContent("figures", locale),
  ])

  const today = new Date()
  const now = today.getFullYear() + today.getMonth() / 12
  // Entries share one numbering, so a bar and its entry can highlight each other.
  const segments = [
    ...page.experience.map((item) => toSegment(item.organization, item.startYear, item.endYear, now)),
    ...page.education.map((item) => toSegment(item.school, item.startYear, item.endYear, now)),
  ]
  const shown = segments.filter((segment): segment is Segment => segment !== null)
  const number = (index: number) => shown.indexOf(segments[index] as Segment)

  return (
    <div className="site-gutter parcours-page">
      <JsonLd data={breadcrumbGraph([{ name: ui.navHome, path: "/" }, { name: ui.navParcours, path: "/parcours" }], locale)} />
      <header className="page-header">
        <h1 className="page-title reveal">{page.title}</h1>
        <Prose text={page.intro} className="lede reveal mt-6 max-w-[38rem]" />
      </header>

      {shown.length > 0 && (
        <Figure name="timeline" caption={figures.timelineCaption} className="timeline-figure">
          <div className="scroll-x">
            <Timeline alt={figures.timelineAlt} segments={shown} currentYear={today.getFullYear()} />
          </div>
        </Figure>
      )}

      <section className="margin-grid mt-14">
        <h2 className="margin-label">{page.experienceHeading}</h2>
        <ol>
          {page.experience.map((item, index) => (
            <li key={`${item.organization}-${item.role}`} data-entry={number(index)} className="timeline-item">
              <p className="timeline-period">{item.period}</p>
              <div>
                <h3 className="entry-title">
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

      <section className="margin-grid">
        <h2 className="margin-label">{page.educationHeading}</h2>
        <ol>
          {page.education.map((item, index) => (
            <li key={item.school} data-entry={number(index + page.experience.length)} className="timeline-item">
              <p className="timeline-period">{item.period}</p>
              <div>
                <h3 className="entry-title">{item.school}</h3>
                <p className="text-sm text-muted-foreground">{item.degree}</p>
                <Prose text={item.body} className="mt-2 max-w-2xl" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {page.skills.length > 0 && (
        <section className="margin-grid">
          <h2 className="margin-label">{page.skillsHeading}</h2>
          <p className="max-w-2xl text-lg">{page.skills.join(", ")}</p>
        </section>
      )}
    </div>
  )
}
