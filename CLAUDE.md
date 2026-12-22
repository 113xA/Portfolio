# Working on verral.net

Read `README.md` for the stack and scripts and `DESIGN.md` for the visual rules.

- Package manager: pnpm. Node 22+.
- Next.js 16: read the bundled docs in `node_modules/next/dist/docs/` before using an API. Request interception lives in `src/proxy.ts` (export `proxy`), not middleware.
- Every page lives under `src/app/(frontend)/[locale]/`. Text comes from `src/content/site.ts` (FR and EN side by side) until it moves into Payload collections.
- Client components only where there is interaction or animation. Everything else stays a server component and is prerendered.
- Every animation must respect `prefers-reduced-motion` and must not delay the first paint: heavy code loads after idle.
- Never invent facts about Alexandre. Missing information is written `[[À COMPLÉTER : …]]`.
- Before a PR: `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
- Before you start, tell the user in a sentence or two what you plan to do. While you work, give the user a short update alongside your next tool call whenever you start a major new part of the work, change your plan, or launch something slow.
- On visual work (pages, 3D scenes, animations, illustrations), make visuals look better than a simple first version. Within the rules in `DESIGN.md`, that means better materials, light, edges and motion, not more effects.
