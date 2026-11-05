import { draftMode } from "next/headers"
import { NextResponse } from "next/server"
import { adminRoute } from "@/lib/auth/guard"

/** Turns on draft viewing for this browser, then opens the page. Admin only. */
export const GET = adminRoute(async (request) => {
  const requested = request.nextUrl.searchParams.get("path") ?? "/"
  // Same-site paths only, so this can't be used as an open redirect.
  const path = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/"
  ;(await draftMode()).enable()
  return new NextResponse(null, { status: 307, headers: { Location: path } })
})
