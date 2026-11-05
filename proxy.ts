import { NextResponse, type NextRequest } from "next/server"

const isDev = process.env.NODE_ENV === "development"

function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "frame-src https://open.spotify.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ")
}

function sectionFor(path: string): string {
  if (path.startsWith("/frog-tech")) return "frogtech"
  if (path.startsWith("/studies")) return "studies"
  if (path.startsWith("/parcours")) return "parcours"
  if (path.startsWith("/axiom")) return "axiom"
  return "hub"
}

/**
 * Serves English without a prefix and French under /fr, so each language has its
 * own indexable address, and gives every response a fresh CSP nonce.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || "/"
    return NextResponse.redirect(url, 308)
  }

  const isFrench = pathname === "/fr" || pathname.startsWith("/fr/")
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/")
  const localeFree = isFrench ? pathname.slice(3) || "/" : pathname

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const csp = contentSecurityPolicy(nonce)
  const headers = new Headers(request.headers)
  headers.set("x-nonce", nonce)
  headers.set("Content-Security-Policy", csp)
  headers.set("x-locale", isFrench ? "fr" : "en")
  headers.set("x-section", sectionFor(localeFree))

  let response: NextResponse
  if (isAdmin || isFrench) {
    response = NextResponse.next({ request: { headers } })
  } else {
    const url = request.nextUrl.clone()
    url.pathname = `/en${pathname === "/" ? "" : pathname}`
    response = NextResponse.rewrite(url, { request: { headers } })
  }
  response.headers.set("Content-Security-Policy", csp)
  return response
}

export const config = {
  // Skips API routes, build assets, uploads, share images and files such as robots.txt.
  matcher: ["/((?!api/|_next/|media/|og/|.*\\..*).*)"],
}
