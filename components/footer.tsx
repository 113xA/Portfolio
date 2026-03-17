"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { useTheme } from "@/contexts/theme-context"
import { useLanguage } from "@/contexts/language-context"
import { Github, Linkedin, Mail, ExternalLink } from "lucide-react"

const socialLinks = [
  { href: "https://github.com/113xA", icon: Github, label: "GitHub" },
  { href: "https://linkedin.com/in/alexverr", icon: Linkedin, label: "LinkedIn" },
  { href: "mailto:contact@verrechia.dev", icon: Mail, label: "Email" },
]

export function Footer() {
  const pathname = usePathname()
  const { routeTheme } = useTheme()
  const { t } = useLanguage()

  // Don't render footer on admin pages
  if (pathname?.startsWith("/admin")) {
    return null
  }

  const siteLinks = [
    { href: "/", labelKey: "nav.hub" },
    { href: "/opus", labelKey: "nav.opus" },
    { href: "/artist", labelKey: "nav.artist" },
    { href: "/studies", labelKey: "nav.studies" },
    { href: "/venture-lab", labelKey: "nav.venturelab" },
    { href: "/parcours", labelKey: "nav.parcours" },
  ]

  const footerLabel =
    routeTheme === "opus"
      ? "Opus Studio"
      : routeTheme === "artist"
      ? "113xA"
      : routeTheme === "studies"
      ? t("nav.studies")
      : routeTheme === "venturelab"
      ? "Venture Lab"
      : "Verrechia Alexandre"

  return (
    <motion.footer
      className="relative border-t border-border/50 bg-background/80 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Theme accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <motion.div
              className="flex items-center gap-3"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">
                  {routeTheme === "opus"
                    ? "O"
                    : routeTheme === "artist"
                    ? "X"
                    : routeTheme === "studies"
                    ? "U"
                    : routeTheme === "venturelab"
                    ? "V"
                    : "P"}
                </span>
              </div>
              <span className="font-medium text-foreground">{footerLabel}</span>
            </motion.div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              {t("footer.description")}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-4">{t("footer.navigation")}</h4>
            <ul className="grid grid-cols-2 gap-2">
              {siteLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1 group"
                  >
                    {t(link.labelKey)}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-4">{t("footer.connect")}</h4>
            <div className="flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-secondary/50 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={social.label}
                  >
                    <Icon className="w-4 h-4" />
                  </motion.a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border/30 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Verrechia Alexandre. {t("footer.rights")}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("footer.builtWith")}{" "}
            <span className="text-primary">Next.js</span>
            {" & "}
            <span className="text-primary">Framer Motion</span>
          </p>
        </div>
      </div>
    </motion.footer>
  )
}
