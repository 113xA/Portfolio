import Link from "next/link"
import type { SettingsContent, UiContent } from "@/content/types"
import { localePath, type Locale } from "@/lib/i18n"
import { SmartLink } from "./prose"

export function Footer({ ui, settings, locale }: { ui: UiContent; settings: SettingsContent; locale: Locale }) {
  return (
    <footer className="site-gutter mt-24 border-t border-border py-8 text-sm text-muted-foreground">
      <div className="flex flex-wrap justify-between gap-x-12 gap-y-4">
        <p className="max-w-md">{settings.summary}</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          <li>
            <Link className="text-link" href={`${localePath(locale, "/")}#contact`}>
              {ui.navContact}
            </Link>
          </li>
          {settings.github && (
            <li>
              <SmartLink className="text-link" href={settings.github}>{ui.linkGithub}</SmartLink>
            </li>
          )}
          {settings.linkedin && (
            <li>
              <SmartLink className="text-link" href={settings.linkedin}>{ui.linkLinkedin}</SmartLink>
            </li>
          )}
        </ul>
      </div>
      <p className="mt-6 text-xs">
        © {new Date().getFullYear()} {settings.fullName}. {ui.footerRights}
      </p>
    </footer>
  )
}
