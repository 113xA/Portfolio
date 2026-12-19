/** The public address of the site, without a trailing slash. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://verral.net').replace(/\/$/, '')

/** The pages search engines should know, as paths under a language. */
export const publicPaths = ['', '/ingenieur', '/axiom', '/confidentialite', '/mentions-legales'] as const
