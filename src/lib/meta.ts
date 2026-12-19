import type { Metadata } from 'next'
import type { Locale } from './i18n'

export type OgImage = 'home' | 'ingenieur' | 'axiom'

const alts: Record<OgImage, Record<Locale, string>> = {
  home: { fr: 'Un monolithe noir tranché, sur fond noir. Alexandre Verrechia, Ingénieur et Axiom.', en: 'A sliced black monolith on black. Alexandre Verrechia, Engineer and Axiom.' },
  ingenieur: { fr: 'Le monolithe découpé en tranches, avec cotes et grille. Ingénieur.', en: 'The monolith cut into slices, with dimension lines and a grid. Engineer.' },
  axiom: { fr: 'Les tranches du monolithe vibrent comme une membrane de haut-parleur. Axiom.', en: 'The monolith’s slices beat like a loudspeaker membrane. Axiom.' },
}

/** Open Graph and Twitter cards for a page, with its own share image. */
export function shareMeta(locale: Locale, path: string, title: string, description: string, image: OgImage = 'home'): Metadata {
  const url = `/og/${locale}-${image}.jpg`
  return {
    openGraph: {
      type: 'website',
      siteName: 'verral.net',
      locale: locale === 'fr' ? 'fr_BE' : 'en_GB',
      url: `/${locale}${path}`,
      title,
      description,
      images: [{ url, width: 1200, height: 630, alt: alts[image][locale] }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [url] },
  }
}
