export type HubCardId = "frogtech" | "artist" | "studies" | "parcours"

/** Hub cards: titles use i18n keys where noted; subtitles always use `hub.cardSubtitle.{id}`. */
export const hubCards: readonly {
  id: HubCardId
  href: string
  /** Brand-style title, not translated */
  displayTitle?: string
  /** `t(titleKey)` when set */
  titleKey?: string
}[] = [
  { id: "frogtech", href: "/frog-tech", displayTitle: "Frog Tech" },
  { id: "artist", href: "/artist", displayTitle: "Axiom" },
  { id: "studies", href: "/studies", titleKey: "hub.cardTitle.studies" },
  { id: "parcours", href: "/parcours", displayTitle: "Parcours" },
]
