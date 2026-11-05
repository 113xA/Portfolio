import Link from "next/link"
import { headers } from "next/headers"
import { Figure } from "@/components/figures/figure"
import { ZeroAmplitude } from "@/components/figures/zero"
import { getContent } from "@/lib/cms/content"
import { isLocale, localePath } from "@/lib/i18n"

export default async function NotFound() {
  const value = (await headers()).get("x-locale") ?? "en"
  const locale = isLocale(value) ? value : "en"
  const [ui, figures] = await Promise.all([getContent("ui", locale), getContent("figures", locale)])
  return (
    <div className="site-gutter pt-24">
      <h1 className="page-title">{ui.notFoundTitle}</h1>
      <p className="lede mt-6">{ui.notFoundBody}</p>
      <Figure name="zero" caption={figures.zeroCaption} className="mt-12 max-w-2xl">
        <ZeroAmplitude alt={figures.zeroAlt} />
      </Figure>
      <p className="mt-8">
        <Link className="text-link" href={localePath(locale, "/")}>
          {ui.notFoundLink}
        </Link>
      </p>
    </div>
  )
}
