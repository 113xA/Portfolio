/** @type {import('next').NextConfig} */
const deploy = process.env.DEPLOY_TARGET

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // With static export, `foo.html` + `foo/` folders both exist; trailingSlash uses `foo/index.html`
  // so Apache/nginx can serve `/foo/` as a page instead of listing `foo/` directory contents.
  trailingSlash: deploy === "static",
  // DEPLOY_TARGET=static → `out/` (FTP static). DEPLOY_TARGET=standalone → Node server bundle.
  output:
    deploy === "static"
      ? "export"
      : deploy === "standalone"
        ? "standalone"
        : undefined,
  async redirects() {
    return [
      { source: "/opus", destination: "/frog-tech", permanent: true },
      { source: "/opus/", destination: "/frog-tech/", permanent: true },
    ]
  },
}

export default nextConfig
