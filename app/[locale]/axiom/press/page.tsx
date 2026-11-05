import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { JsonLd } from "@/components/site/json-ld"
import { CmsImage, Prose } from "@/components/site/prose"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"
import { breadcrumbGraph } from "@/lib/seo/jsonld"
import { pageMetadata } from "@/lib/seo/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, settings] = await Promise.all([getContent("press", locale), getContent("settings", locale)])
  return pageMetadata({
    locale,
    path: "/axiom/press",
    title: page.seoTitle,
    description: page.seoDescription,
    shareImage: page.shareImage,
    ogKey: "press",
    siteName: settings.fullName,
    twitterHandle: settings.twitterHandle,
  })
}

export default async function PressPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [page, settings, ui] = await Promise.all([
    getContent("press", locale),
    getContent("settings", locale),
    getContent("ui", locale),
  ])

  return (
    <div className="site-gutter">
      <JsonLd
        data={breadcrumbGraph(
          [
            { name: ui.navHome, path: "/" },
            { name: ui.navAxiom, path: "/axiom" },
            { name: ui.navPress, path: "/axiom/press" },
          ],
          locale
        )}
      />
      <header className="page-header">
        <h1 className="axiom-title reveal">{page.title}</h1>
        <Prose text={page.intro} className="lede reveal mt-6 max-w-[38rem]" />
      </header>

      <section className="grid gap-10 border-t border-border py-10 md:grid-cols-2">
        <div>
          <h2 className="axiom-heading mb-3">{page.shortBioHeading}</h2>
          <Prose text={page.shortBio} className="max-w-prose space-y-3" />
        </div>
        <div>
          <h2 className="axiom-heading mb-3">{page.longBioHeading}</h2>
          <Prose text={page.longBio} className="max-w-prose space-y-3" />
        </div>
      </section>

      {page.photos.length > 0 && (
        <section className="border-t border-border py-10">
          <h2 className="axiom-heading mb-4">{page.photosHeading}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {page.photos.map((photo) => (
              <li key={photo.image}>
                <a href={photo.image} download>
                  <CmsImage src={photo.image} alt={photo.caption} width={800} height={800} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-square h-auto w-full object-cover" />
                </a>
                <p className="mt-2 text-sm text-muted-foreground">
                  {photo.caption}
                  {photo.credit && ` ${ui.pressPhotoBy} ${photo.credit}`}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.logos.length > 0 && (
        <section className="border-t border-border py-10">
          <h2 className="axiom-heading mb-4">{page.logosHeading}</h2>
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-3">
            {page.logos.map((logo) => (
              <li key={logo.image}>
                <div className="logo-tile">
                  <CmsImage src={logo.image} alt={logo.label} width={400} height={400} sizes="(min-width: 768px) 33vw, 50vw" className="max-h-full w-auto object-contain" />
                </div>
                <a className="text-link mt-2 inline-block text-sm" href={logo.image} download>
                  {ui.pressDownload}: {logo.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.documents.length > 0 && (
        <section className="border-t border-border py-10">
          <h2 className="axiom-heading mb-4">{page.documentsHeading}</h2>
          <ul className="space-y-1">
            {page.documents.map((document) => (
              <li key={document.file}>
                <a className="text-link" href={document.file} download>{document.label}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-t border-border pt-10">
        <h2 className="axiom-heading mb-3">{page.bookingHeading}</h2>
        <Prose text={page.bookingBody} className="max-w-prose" />
        <p className="mt-3">
          {settings.axiomEmail ? (
            <a className="text-link" href={`mailto:${settings.axiomEmail}`}>{settings.axiomEmail}</a>
          ) : (
            <Link className="text-link" href={`${localePath(locale, "/")}#contact`}>{ui.pressContact}</Link>
          )}
        </p>
      </section>
    </div>
  )
}
