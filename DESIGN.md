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

- **Home:** one screen, two ways in. A hydrogen orbital drawn with up to 42,000 particles sampled from $|\psi|^2$ sits behind two large links. Pointing at Axiom turns the cloud into ΛXIØM; pointing at Ingénieur brings the orbital back. A click excites the atom to the next orbital. The name is not drawn on screen; it stays in the page title and for screen readers.
- **Ingénieur:** a line grid bent by the cursor like a potential field; headings decode from mathematical glyphs.
- **Axiom:** the white page tears open along a jagged edge; a wall of sleeves where the record slides out and spins while the preview plays.

## Rules

- Restraint first: at most one moving thing on screen at a time, few words above the fold.
- No gradients, no glow, no rounded cards, no stock icons.
- Touch targets at least 44 px. Visible focus everywhere.
