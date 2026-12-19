# Design

Direction A, "Orbitale": quiet black and white pages, one spectacular moment per page.

## Tokens (`src/app/(frontend)/globals.css`)

| Token | Dark | Light |
|---|---|---|
| `--bg` | #000 | #fff |
| `--ink` | #f2f2f2 | #0a0a0a |
| `--mute` | #8c8c8c | #6b6b6b |
| `--line` | #262626 | #e4e4e4 |

Axiom is always dark (`.night`). Type: Host Grotesk (300 to 700), large sizes with tight tracking (−0.04 to −0.06 em); JetBrains Mono for labels, 11 to 12 px, uppercase, +0.08 em.

## Moments

- **Home:** one long scroll over a real-time 3D scene ("Monolithe tranché"). A black monolith is built slice by slice at load. Scrolling cuts it apart like a scanner for Ingénieur (slices spread and twist, a ring of light sweeps through, dimension lines and a floor grid draw in), then the slices close up, face the camera and beat like a loudspeaker membrane at 150 BPM for Axiom. Each chapter shows its title and a way in; both links are also at the bottom of the first screen. A click bursts the slices apart. Phones get a lighter version (no post-processing). The light theme has its own render (no tone mapping, no bloom), so the monolith stays pure black on white. The name is not drawn on screen; it stays in the page title and for screen readers.
- **Ingénieur:** a line grid bent by the cursor like a potential field; headings decode from mathematical glyphs.
- **Axiom:** the white page tears open along a jagged edge; a wall of sleeves where the record slides out and spins while the preview plays.

## Rules

- Restraint first: at most one moving thing on screen at a time, few words above the fold.
- No gradients, no glow, no rounded cards, no stock icons.
- Touch targets at least 44 px. Visible focus everywhere.

- **Themes:** the browser's setting decides, dark when it has none, and is followed live. The ◐ button overrides it for the visit only. Every page, Axiom included, exists in both themes.
- **Utility pages:** 404, thank-you, privacy and legal notice reuse the editorial layout and the sliced-monolith motif in CSS.
