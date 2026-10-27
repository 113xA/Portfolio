export type RouteTheme =
  | "hub"
  | "opus"
  | "artist"
  | "studies"
  | "venturelab"
  | "parcours"

export type RouteThemeVisual = {
  accent: string
  glow: string
  selectorRadius: number
  selectorClipPath?: string
  cardRadius: string
  cardClipPath?: string
  logoRadius: string
  logoClipPath?: string
  logoLetter: string
}

export const ROUTE_THEMES: Record<RouteTheme, RouteThemeVisual> = {
  hub: {
    accent: "oklch(0.98 0 0)",
    glow: "oklch(0.72 0.14 260)",
    selectorRadius: 9999,
    cardRadius: "1rem",
    logoRadius: "8px",
    logoLetter: "P",
  },
  opus: {
    accent: "oklch(0.75 0.18 200)",
    glow: "oklch(0.75 0.18 200)",
    selectorRadius: 10,
    selectorClipPath:
      "polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0% 50%)",
    cardRadius: "0.75rem",
    cardClipPath:
      "polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0% 50%)",
    logoRadius: "10px",
    logoClipPath:
      "polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0% 50%)",
    logoLetter: "F",
  },
  artist: {
    accent: "oklch(0.65 0.22 145)",
    glow: "oklch(0.65 0.22 145)",
    selectorRadius: 0,
    cardRadius: "0",
    logoRadius: "0px",
    logoLetter: "Λ",
  },
  studies: {
    accent: "oklch(0.75 0.15 65)",
    glow: "oklch(0.75 0.15 65)",
    selectorRadius: 9999,
    cardRadius: "9999px",
    logoRadius: "9999px",
    logoLetter: "U",
  },
  venturelab: {
    accent: "oklch(0.7 0.18 35)",
    glow: "oklch(0.7 0.18 35)",
    selectorRadius: 5,
    selectorClipPath: "polygon(50% 4%, 96% 38%, 78% 96%, 22% 96%, 4% 38%)",
    cardRadius: "0.35rem",
    cardClipPath: "polygon(50% 4%, 96% 38%, 78% 96%, 22% 96%, 4% 38%)",
    logoRadius: "5px",
    logoClipPath: "polygon(50% 4%, 96% 38%, 78% 96%, 22% 96%, 4% 38%)",
    logoLetter: "V",
  },
  parcours: {
    accent: "oklch(0.72 0.12 315)",
    glow: "oklch(0.72 0.12 315)",
    selectorRadius: 9999,
    cardRadius: "9999px",
    logoRadius: "9999px",
    logoLetter: "R",
  },
}

export const ROUTE_THEME_BY_PATH: Record<string, RouteTheme> = {
  "/": "hub",
  "/frog-tech": "opus",
  "/opus": "opus",
  "/artist": "artist",
  "/studies": "studies",
  "/venture-lab": "venturelab",
  "/parcours": "parcours",
}

export function getRouteThemeFromPath(pathname: string): RouteTheme {
  return ROUTE_THEME_BY_PATH[pathname] ?? "hub"
}

