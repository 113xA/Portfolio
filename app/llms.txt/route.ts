import { DOCUMENTS } from "@/content/schema"
import type {
  AxiomContent,
  FrogTechContent,
  HomeContent,
  PressContent,
  ReleasesContent,
  SettingsContent,
  StudiesContent,
  ParcoursContent,
} from "@/content/types"
import { localize } from "@/lib/cms/fields"
import { getPublished } from "@/lib/cms/store"
import { absoluteUrl } from "@/lib/site-config"

export const dynamic = "force-dynamic"

function english<T>(id: keyof typeof DOCUMENTS): T {
  return localize<T>(DOCUMENTS[id].fields, getPublished(id), "en")
}

/** A plain-language summary for AI assistants, built from the published content. */
export function GET() {
  const settings = english<SettingsContent>("settings")
  const home = english<HomeContent>("home")
  const studies = english<StudiesContent>("studies")
  const frogTech = english<FrogTechContent>("frogTech")
  const parcours = english<ParcoursContent>("parcours")
  const axiom = english<AxiomContent>("axiom")
  const press = english<PressContent>("press")
  const releases = english<ReleasesContent>("releases")

  const page = (title: string, path: string, description: string) =>
    `- [${title}](${absoluteUrl(path)}): ${description}`

  const text = [
    `# ${settings.fullName}`,
    "",
    `> ${settings.summary}`,
    "",
    home.intro,
    "",
    "## Engineering",
    "",
    page("Studies", "/studies", studies.seoDescription),
    page("Frog Tech", "/frog-tech", frogTech.seoDescription),
    page("Parcours", "/parcours", parcours.seoDescription),
    "",
    `## ${settings.artistName}`,
    "",
    page(settings.artistName, "/axiom", axiom.seoDescription),
    page("Press kit", "/axiom/press", press.seoDescription),
    ...releases.items.map((release) =>
      page(release.title, `/axiom/${release.slug}`, `${release.type}, ${release.year}`)
    ),
    "",
    "## Languages",
    "",
    `Every page is also available in French under ${absoluteUrl("/fr")}.`,
    "",
  ].join("\n")

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
