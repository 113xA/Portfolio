/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained Node server for the VPS (see scripts/build-standalone.mjs).
  output: process.env.DEPLOY_TARGET === "standalone" ? "standalone" : undefined,
  async redirects() {
    return [
      { source: "/opus", destination: "/frog-tech", permanent: true },
      { source: "/venture-lab", destination: "/parcours", permanent: true },
    ]
  },
}

export default nextConfig
