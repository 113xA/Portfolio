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

- **Home:** one screen, two ways in, over a real-time 3D scene: a crystal of dark glass made of shards, with electrons on three orbits. At load the shards fly in from the dark and weld together in a flash. Pointing at Axiom cracks the crystal open; pointing at Ingénieur calms it and sharpens the orbits; a click shatters it and it pulls itself back together. Phones get a lighter version (polished black metal, no post-processing). The name is not drawn on screen; it stays in the page title and for screen readers.
- **Ingénieur:** a line grid bent by the cursor like a potential field; headings decode from mathematical glyphs.
- **Axiom:** the white page tears open along a jagged edge; a wall of sleeves where the record slides out and spins while the preview plays.

## Rules

- Restraint first: at most one moving thing on screen at a time, few words above the fold.
- No gradients, no glow, no rounded cards, no stock icons.
- Touch targets at least 44 px. Visible focus everywhere.
