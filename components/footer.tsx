"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { useLanguage } from "@/contexts/language-context"
import {
  ROUTE_THEMES,
  getRouteThemeFromPath,
  type RouteTheme,
} from "@/lib/route-theme"

// Theme configuration for each section
const sections = [
  {
    labelKey: "nav.hub",
    href: "/",
    themeKey: "hub" as RouteTheme,
  },
  {
    labelKey: "nav.opus",
    href: "/frog-tech",
    themeKey: "opus" as RouteTheme,
  },
  {
    labelKey: "nav.artist",
    href: "/artist",
    themeKey: "artist" as RouteTheme,
  },
  {
    labelKey: "nav.studies",
    href: "/studies",
    themeKey: "studies" as RouteTheme,
  },
  {
    labelKey: "nav.venturelab",
    href: "/venture-lab",
    themeKey: "venturelab" as RouteTheme,
  },
  {
    labelKey: "nav.parcours",
    href: "/parcours",
    themeKey: "parcours" as RouteTheme,
  },
]

function SectionButton({
  section,
  isActive,
  index,
}: {
  section: (typeof sections)[0]
  isActive: boolean
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      <Link href={section.href}>
        <motion.div
          className="relative flex items-center justify-center cursor-pointer transition-all w-[80px] h-[80px] md:w-[64px] md:h-[64px] lg:w-[56px] lg:h-[56px]"
          style={{
            backgroundColor: ROUTE_THEMES[section.themeKey].accent,
            borderRadius: ROUTE_THEMES[section.themeKey].cardRadius,
            clipPath: ROUTE_THEMES[section.themeKey].cardClipPath,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={{
            boxShadow: isActive
              ? `0 0 30px ${ROUTE_THEMES[section.themeKey].glow}, inset 0 0 20px ${ROUTE_THEMES[section.themeKey].glow}`
              : "0 4px 20px rgba(0, 0, 0, 0.2)",
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Animated border glow for active state */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{
              boxShadow: isActive
                ? `0 0 30px ${ROUTE_THEMES[section.themeKey].glow}, inset 0 0 20px ${ROUTE_THEMES[section.themeKey].glow}`
                : "none",
              opacity: isActive ? 1 : 0,
              borderRadius: ROUTE_THEMES[section.themeKey].cardRadius,
              clipPath: ROUTE_THEMES[section.themeKey].cardClipPath,
            }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />

          {/* Letter/Icon */}
          <motion.span
            className="text-2xl md:text-3xl font-black text-background relative z-10"
            animate={{
              rotate: isActive ? 5 : 0,
            }}
            transition={{ duration: 0.4 }}
          >
            {ROUTE_THEMES[section.themeKey].logoLetter}
          </motion.span>

          {/* Active indicator dot */}
          <motion.div
            className="absolute bottom-2 right-2 w-2 h-2 rounded-full z-20"
            style={{ backgroundColor: ROUTE_THEMES[section.themeKey].accent }}
            animate={{
              scale: isActive ? 1.2 : 0.5,
              opacity: isActive ? 1 : 0.3,
            }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>
      </Link>
    </motion.div>
  )
}

export function Footer() {
  const pathname = usePathname()
  const { t } = useLanguage()

  // Don't render footer on admin pages
  if (pathname?.startsWith("/admin")) {
    return null
  }

  // Determine active section
  const pathTheme = getRouteThemeFromPath(pathname ?? "/")
  const activeSection =
    sections.find((s) => s.themeKey === pathTheme) || sections[0]
  const activeTheme = ROUTE_THEMES[activeSection.themeKey]

  return (
    <motion.footer
      className="relative border-t border-border/50 bg-background/80 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Theme accent line */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        animate={{
          boxShadow: `0 0 20px ${activeTheme.glow}`,
        }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
        {/* Theme Section Buttons */}
        <motion.div
          className="flex flex-wrap justify-center gap-4 md:gap-6 mb-12 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {sections.map((section, index) => (
            <SectionButton
              key={section.href}
              section={section}
              isActive={activeSection.themeKey === section.themeKey}
              index={index}
            />
          ))}
        </motion.div>

        {/* Footer Info */}
        <motion.div
          className="flex flex-col items-center justify-center gap-4 pt-6 border-t border-border/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <p className="text-xs md:text-sm text-muted-foreground text-center">
            &copy; {new Date().getFullYear()} Verrechia Alexandre. {t("footer.rights")}
          </p>
        </motion.div>

        {/* Section name indicator */}
        <motion.div
          className="text-center mt-6"
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.3 }}
        >
          <motion.span
            className="text-xs tracking-widest uppercase text-muted-foreground"
            animate={{ color: activeTheme.accent }}
            transition={{ duration: 0.5 }}
          >
            {t(activeSection.labelKey)}
          </motion.span>
        </motion.div>
      </div>
    </motion.footer>
  )
}
