export type HubCardId = "opus" | "artist" | "studies" | "venturelab"

/** Hub cards: titles use i18n keys where noted; subtitles always use `hub.cardSubtitle.{id}`. */
export const hubCards: readonly {
  id: HubCardId
  href: string
  /** Brand-style title, not translated */
  displayTitle?: string
  /** `t(titleKey)` when set */
  titleKey?: string
}[] = [
  { id: "opus", href: "/opus", displayTitle: "OPUS" },
  { id: "artist", href: "/artist", displayTitle: "113xA" },
  { id: "studies", href: "/studies", titleKey: "hub.cardTitle.studies" },
  { id: "venturelab", href: "/venture-lab", titleKey: "hub.cardTitle.venturelab" },
]
