const old = (from, to) => [
  { source: from, destination: to, permanent: true },
  { source: `/fr${from}`, destination: `/fr${to}`, permanent: true },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained Node server for the VPS (see scripts/build-standalone.mjs).
  output: process.env.DEPLOY_TARGET === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  // Never ship the local database, uploads or backups inside the deploy bundle.
  outputFileTracingExcludes: { "*": ["data/**"] },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      ...old("/opus", "/frog-tech"),
      ...old("/venture-lab", "/parcours"),
      ...old("/artist", "/axiom"),
    ]
  },
  async rewrites() {
    // English has no prefix: /studies is served by app/[locale] with locale "en".
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        {
          source: "/:path((?!fr(?:/|$)|en(?:/|$)|admin(?:/|$)|api/|_next/|media/|og/|.*\\.).+)",
          destination: "/en/:path",
        },
      ],
    }
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ]
  },
}

export default nextConfig
