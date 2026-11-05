import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { SpotifyPlayer } from "@/components/axiom/spotify-player"
import { JsonLd } from "@/components/site/json-ld"
import { CmsImage, Prose, SmartLink } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath, type Locale } from "@/lib/i18n"
import { breadcrumbGraph, recordingGraph } from "@/lib/seo/jsonld"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string; slug: string }> }

async function findRelease(locale: Locale, slug: string) {
  const { items } = await getContent("releases", locale)
  return items.find((item) => item.slug === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [release, settings] = await Promise.all([findRelease(locale, slug), getContent("settings", locale)])
  if (!release) return {}
  const fallback =
    locale === "fr"
      ? `${release.title}, un single rawstyle de ${settings.artistName}${release.year ? ` (${release.year})` : ""}.`
      : `${release.title}, a rawstyle single by ${settings.artistName}${release.year ? ` (${release.year})` : ""}.`
  return pageMetadata({
    locale,
    path: `/axiom/${slug}`,
    title: `${release.title} by ${settings.artistName}`,
    description: release.description || fallback,
    shareImage: release.cover,
    ogKey: `release/${slug}`,
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function ReleasePage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const release = await findRelease(locale, slug)
  if (!release) notFound()
  const [settings, ui] = await Promise.all([getContent("settings", locale), getContent("ui", locale)])

  const links = [
    ["Spotify", release.spotifyUrl || settings.axiomSpotify],
    ["SoundCloud", release.soundcloudUrl],
    ["Apple Music", release.appleMusicUrl],
    ["YouTube", release.youtubeUrl],
  ].filter(([, href]) => href)

  return (
    <div className="site-gutter pt-10">
      <JsonLd data={recordingGraph(settings, locale, release)} />
      <JsonLd
        data={breadcrumbGraph(
          [
            { name: ui.navHome, path: "/" },
            { name: ui.navAxiom, path: "/axiom" },
            { name: release.title, path: `/axiom/${release.slug}` },
          ],
          locale
        )}
      />
      <p className="mb-8 text-sm">
        <Link className="text-link" href={localePath(locale, "/axiom")}>
          ← {ui.releaseBack}
        </Link>
      </p>
      <article className="grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
        {release.cover ? (
          <CmsImage src={release.cover} alt={release.title} width={700} height={700} sizes="(min-width: 768px) 22rem, 100vw" priority className="reveal aspect-square h-auto w-full object-cover" />
        ) : (
          <div aria-hidden className="release-tile reveal">{release.title}</div>
        )}
        <div className="reveal">
          <h1 className="axiom-title">{release.title}</h1>
          <p className="mt-2 text-muted-foreground">
            {settings.artistName}
            {release.featuring && ` ${ui.releaseFeaturing} ${release.featuring}`}
            {release.type && ` · ${release.type}`}
            {release.year && ` · ${release.year}`}
          </p>
          <Prose text={release.description} className="mt-6 max-w-xl" />
          {links.length > 0 && (
            <div className="mt-8">
              <h2 className="axiom-heading mb-2">{ui.releaseListen}</h2>
              <ul className="space-y-1">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <SmartLink className="text-link" href={href}>{label}</SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </article>
      {release.spotifyUrl && (
        <div className="mt-12">
          <SpotifyPlayer url={release.spotifyUrl} title={`${release.title} on Spotify`} label={ui.loadPlayer} notice={ui.playerNotice} />
        </div>
      )}
    </div>
  )
}
