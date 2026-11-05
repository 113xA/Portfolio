import type { NextRequest } from "next/server"

/**
 * Client address as set by the reverse proxy (see the README's nginx config).
 * Falls back to the last X-Forwarded-For hop, the only one a client can't forge.
 */
export function clientIp(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim()
  if (real) return real
  const forwarded = headers.get("x-forwarded-for")?.split(",").pop()?.trim()
  return forwarded || "local"
}

/** Blocks cross-site writes: the browser's Origin header must match this site. */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return false
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host")
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}
