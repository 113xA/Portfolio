import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { SpotifyPlayer } from "@/components/axiom/spotify-player"
import { Figure } from "@/components/figures/figure"
import { Kick } from "@/components/figures/kick"
import { JsonLd } from "@/components/site/json-ld"
import { CmsImage, Prose, SmartLink } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"
import { artistGraph, breadcrumbGraph } from "@/lib/seo/jsonld"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, settings] = await Promise.all([getContent("axiom", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/axiom",
    title: page.seoTitle,
    description: page.seoDescription,
    shareImage: page.shareImage,
    ogKey: "axiom",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function AxiomPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [page, releases, settings, ui, figures] = await Promise.all([
    getContent("axiom", locale),
    getContent("releases", locale),
    getContent("settings", locale),
    getContent("ui", locale),
    getContent("figures", locale),
  ])

  const links = [
    ["Spotify", settings.axiomSpotify],
    ["SoundCloud", settings.axiomSoundcloud],
    ["Instagram", settings.axiomInstagram],
    ["Apple Music", settings.axiomAppleMusic],
    ["YouTube", settings.axiomYoutube],
    ["Linktree", settings.axiomLinktree],
  ].filter(([, href]) => href)

  return (
    <>
      <JsonLd data={artistGraph(settings, locale, page.intro, releases.items)} />
      <JsonLd data={breadcrumbGraph([{ name: ui.navHome, path: "/" }, { name: ui.navAxiom, path: "/axiom" }], locale)} />

      <h1 className="sr-only">{page.heading}</h1>
      {page.banner && (
        <CmsImage src={page.banner} alt="" width={1024} height={435} sizes="100vw" priority className="axiom-banner" />
      )}

      <Figure name="kick" caption={figures.kickCaption} className="kick-figure">
        <Kick alt={figures.kickAlt} />
      </Figure>

      <div className="site-gutter">
        <section className="grid gap-6 py-12 md:grid-cols-2 md:py-16">
          <Prose text={page.intro} className="axiom-intro reveal" />
          <Prose text={page.bio} className="reveal max-w-md text-muted-foreground md:pt-1" />
        </section>

        {settings.axiomSpotify && (
          <section className="pb-12">
            <h2 className="axiom-heading mb-4">{page.listenHeading}</h2>
            <SpotifyPlayer url={settings.axiomSpotify} title={`${settings.artistName} on Spotify`} label={ui.loadPlayer} notice={ui.playerNotice} />
          </section>
        )}

        <section className="pb-12">
          <h2 className="axiom-heading mb-4">{page.releasesHeading}</h2>
          <ol className="border-t border-border">
            {releases.items.map((release) => (
              <li key={release.slug} className="border-b border-border">
                <Link href={localePath(locale, `/axiom/${release.slug}`)} className="release-row">
                  <span className="release-title">{release.title}</span>
                  <span className="text-sm text-muted-foreground">
                    {release.featuring && `${ui.releaseFeaturing} ${release.featuring} · `}
                    {release.year}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-8 sm:grid-cols-2">
          {links.length > 0 && (
            <div>
              <h2 className="axiom-heading mb-3">{page.linksHeading}</h2>
              <ul className="space-y-1">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <SmartLink className="text-link" href={href}>{label}</SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="axiom-heading mb-3">{ui.navPress}</h2>
            <Link className="text-link" href={localePath(locale, "/axiom/press")}>
              {ui.pressDownload}
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
