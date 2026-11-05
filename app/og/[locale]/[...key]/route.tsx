import fs from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { DOCUMENTS } from "@/content/schema"
import type { ReleasesContent, SettingsContent, UiContent } from "@/content/types"
import { localize } from "@/lib/cms/fields"
import { getPublished } from "@/lib/cms/store"
import { kickWave, linePath } from "@/lib/figures/math.mjs"
import { isLocale, type Locale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

const INKS: Record<string, string> = {
  home: "#ecebe6",
  studies: "#e3b264",
  "frog-tech": "#86cf97",
  parcours: "#dd9f7d",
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
  const ink = INKS[key[0]]
  const display = isAxiom ? null : await fs.readFile(path.join(process.cwd(), "public", "figures", "newsreader-display-light.ttf"))
  const orbital = isAxiom
    ? null
    : `data:image/png;base64,${(await fs.readFile(path.join(process.cwd(), "public", "figures", "orbital-share.png"))).toString("base64")}`
  const kick = linePath(kickWave(500), (value: number, index: number) => [(index / 499) * 1200, 65 - value * 60])

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0d0e10",
          color: "#ecebe6",
          position: "relative",
        }}
      >
        {orbital && (
          // Satori renders plain images only.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={orbital} width={630} height={630} alt="" style={{ position: "absolute", right: -40, top: 0 }} />
        )}
        {isAxiom && (
          <svg width="1200" height="130" viewBox="0 0 1200 130" style={{ position: "absolute", left: 0, top: 96 }}>
            <path d={kick} fill="none" stroke={ink} strokeWidth="1.5" />
          </svg>
        )}
        <div style={{ display: "flex", width: 72, height: 2, background: ink }} />
        <div
          style={{
            display: "flex",
            fontSize: 88,
            lineHeight: 1.05,
            maxWidth: 820,
            fontWeight: isAxiom ? 800 : 300,
            ...(isAxiom ? { marginTop: 150 } : { fontFamily: "Newsreader", letterSpacing: "-0.02em" }),
            textTransform: isAxiom ? "uppercase" : "none",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#a3a29c", maxWidth: 760 }}>
          {isAxiom ? `${settings.artistName} · Rawstyle` : settings.summary}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(display ? { fonts: [{ name: "Newsreader", data: display, weight: 300, style: "normal" as const }] } : {}),
      headers: { "Cache-Control": "public, max-age=86400" },
    }
  )
}
