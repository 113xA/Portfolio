import Link from "next/link"
import { headers } from "next/headers"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"

export default async function NotFound() {
  const value = (await headers()).get("x-locale") ?? "en"
  const locale = isLocale(value) ? value : "en"
  const ui = await getContent("ui", locale)
  return (
    <div className="site-gutter pt-24">
      <h1 className="page-title">{ui.notFoundTitle}</h1>
      <p className="lede mt-6">{ui.notFoundBody}</p>
      <p className="mt-6">
        <Link className="text-link" href={localePath(locale, "/")}>
          {ui.notFoundLink}
        </Link>
      </p>
    </div>
  )
}
