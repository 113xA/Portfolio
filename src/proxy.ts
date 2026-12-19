import { NextResponse, type NextRequest } from 'next/server'
import { isLocale, negotiateLocale } from '@/lib/i18n'

/**
 * Sends a visitor without a language prefix to /fr or /en:
 * their saved choice first, then their browser's language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1]
  if (isLocale(first)) return NextResponse.next()

  const saved = request.cookies.get('locale')?.value
  const locale = isLocale(saved) ? saved : negotiateLocale(request.headers.get('accept-language'))
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url, 307)
}

export const config = {
  // Leaves the admin, the API, build files and anything with an extension alone.
  matcher: ['/((?!admin|api|_next|.*\\..*).*)'],
}
