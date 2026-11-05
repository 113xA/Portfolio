import { ImageResponse } from "next/og"
import { DOCUMENTS } from "@/content/schema"
import type { ReleasesContent, SettingsContent, UiContent } from "@/content/types"
import { localize } from "@/lib/cms/fields"
import { getPublished } from "@/lib/cms/store"
import { isLocale, type Locale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

const ACCENTS: Record<string, string> = {
  home: "#e8e4da",
  studies: "#e0b265",
  "frog-tech": "#7fc98f",
  parcours: "#d99a78",
  axiom: "#ffffff",
  press: "#ffffff",
  release: "#ffffff",
}

function read<T>(id: keyof typeof DOCUMENTS, locale: Locale): T {
  return localize<T>(DOCUMENTS[id].fields, getPublished(id), locale)
}

function titleFor(key: string[], locale: Locale, settings: SettingsContent): string | null {
  const ui = read<UiContent>("ui", locale)
  switch (key[0]) {
    case "home":
      return settings.fullName
    case "studies":
      return ui.navStudies
    case "frog-tech":
      return ui.navFrogTech
    case "parcours":
      return ui.navParcours
    case "axiom":
      return settings.artistName
    case "press":
      return `${settings.artistName}: ${ui.navPress}`
    case "release":
      return read<ReleasesContent>("releases", locale).items.find((item) => item.slug === key[1])?.title ?? null
    default:
      return null
  }
}

/** Plain generated share image. Only titles from published content can be rendered. */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; key: string[] }> }) {
  const { locale, key } = await params
  if (!isLocale(locale)) return new Response("Not found", { status: 404 })
  const settings = read<SettingsContent>("settings", locale)
  const title = titleFor(key, locale, settings)
  if (!title) return new Response("Not found", { status: 404 })

  const isAxiom = ["axiom", "press", "release"].includes(key[0])
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: isAxiom ? "#141414" : "#191816",
          color: "#f2efe8",
        }}
      >
        <div style={{ display: "flex", width: 96, height: 4, background: ACCENTS[key[0]] }} />
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1.05, maxWidth: 1000, textTransform: isAxiom ? "uppercase" : "none" }}>
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#b4b0a6", maxWidth: 1000 }}>
          {isAxiom ? `${settings.artistName} · Rawstyle` : settings.summary}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400" },
    }
  )
}
