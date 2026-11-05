import type { Release, SettingsContent } from "@/content/types"
import { localePath, type Locale } from "@/lib/i18n"
import { absoluteUrl } from "@/lib/site-config"

const compact = (values: string[]) => values.filter(Boolean)
const personId = () => `${absoluteUrl("/")}/#person`
const artistId = () => `${absoluteUrl("/")}/#axiom`

export function artistProfiles(settings: SettingsContent): string[] {
  return compact([
    settings.axiomSpotify,
    settings.axiomSoundcloud,
    settings.axiomInstagram,
    settings.axiomLinktree,
    settings.axiomAppleMusic,
    settings.axiomYoutube,
  ])
}

export function siteGraph(settings: SettingsContent, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId(),
        name: settings.fullName,
        url: absoluteUrl("/"),
        description: settings.summary,
        jobTitle: locale === "fr" ? "Développeur" : "Developer",
        sameAs: compact([settings.github, settings.linkedin]),
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "Université de Liège",
          url: settings.uliege || undefined,
        },
        memberOf: { "@type": "Organization", name: "Frog Tech", url: "https://frog-tech.be/" },
        knowsAbout: ["Data science", "Quantum mechanics", "Software development", "Rawstyle"],
      },
      {
        "@type": "WebSite",
        "@id": `${absoluteUrl("/")}/#website`,
        url: absoluteUrl("/"),
        name: settings.fullName,
        description: settings.summary,
        inLanguage: ["en", "fr"],
        publisher: { "@id": personId() },
      },
    ],
  }
}

export function artistGraph(settings: SettingsContent, locale: Locale, description: string, releases: Release[]) {
  return {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    "@id": artistId(),
    name: settings.artistName,
    url: absoluteUrl(localePath(locale, "/axiom")),
    description,
    genre: "Rawstyle",
    foundingLocation: { "@type": "Country", name: "Belgium" },
    founder: { "@id": personId() },
    sameAs: artistProfiles(settings),
    track: releases.map((release) => ({
      "@type": "MusicRecording",
      name: release.title,
      url: absoluteUrl(localePath(locale, `/axiom/${release.slug}`)),
    })),
  }
}

export function recordingGraph(settings: SettingsContent, locale: Locale, release: Release) {
  return {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: release.title,
    url: absoluteUrl(localePath(locale, `/axiom/${release.slug}`)),
    byArtist: { "@type": "MusicGroup", "@id": artistId(), name: settings.artistName },
    genre: "Rawstyle",
    datePublished: release.year || undefined,
    description: release.description || undefined,
    image: release.cover ? absoluteUrl(release.cover) : undefined,
    sameAs: compact([release.spotifyUrl, release.soundcloudUrl, release.appleMusicUrl, release.youtubeUrl]),
  }
}

export function breadcrumbGraph(items: Array<{ name: string; path: string }>, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  }
}
