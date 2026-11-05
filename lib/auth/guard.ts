import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { NextResponse, type NextRequest } from "next/server"
import { isSameOrigin } from "./request"
import { SESSION_COOKIE, validateSession } from "./session"

/** For admin pages: sends visitors without a valid session to the login page. */
export async function requireSessionOrRedirect() {
  const store = await cookies()
  const session = validateSession(store.get(SESSION_COOKIE)?.value)
  if (!session) redirect("/admin/login")
  return session
}

type Context<P> = { params: Promise<P> }
type Handler<P> = (
  request: NextRequest,
  context: Context<P>,
  token: string
) => Promise<Response> | Response

/** Wraps an admin API route: valid session always, same-origin for any write. */
export function adminRoute<P = Record<string, never>>(handler: Handler<P>) {
  return async (request: NextRequest, context: Context<P>): Promise<Response> => {
    const token = request.cookies.get(SESSION_COOKIE)?.value
    if (!validateSession(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (request.method !== "GET" && !isSameOrigin(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    return handler(request, context, token as string)
  }
}
