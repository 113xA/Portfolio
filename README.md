# verral.net

Personal site of Alexandre Verrechia: two worlds, **Ingénieur** (studies, projects) and **Axiom** (rawstyle, tracks, booking). French and English.

## Stack

- Next.js 16.5 (App Router, `src/proxy.ts` for the language redirect), React 19.2
- Payload 3.97 as the CMS, at `/admin` (SQLite in development, Postgres in production)
- three.js for the home scene (loaded after idle), Canvas 2D for the grid, plain CSS modules. No animation library.
- Fonts self-hosted through Fontsource: Host Grotesk and JetBrains Mono (both OFL)

## Run it

```bash
cp .env.example .env.local   # then fill PAYLOAD_SECRET
pnpm install
pnpm dev                     # http://localhost:3000
```

| Script | What it does |
|---|---|
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm lint` | ESLint (Next core web vitals + TypeScript) |
| `pnpm test` | Vitest unit tests in `tests/unit` |
| `pnpm test:e2e` | Playwright against `pnpm dev` |
| `pnpm build` | Production build |

## Content rules

- Black and white only. No accent colour.
- Nothing private on the site: no address, age, phone or face photo.
- Power ships only as its 30-second extract (`public/audio/power-extrait.mp3`). The full master never goes in the repo.
- The promo set is sent on request, never linked publicly.
- Secrets live in environment variables only.
