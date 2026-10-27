"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence, LayoutGroup } from "framer-motion"
import {
  Sun,
  Moon,
  Home,
  Briefcase,
  Music,
  GraduationCap,
  Rocket,
  Languages,
  Sparkles,
} from "lucide-react"
import { useState } from "react"
import { useTheme } from "@/contexts/theme-context"
import { useLanguage } from "@/contexts/language-context"
import { useAnimations } from "@/contexts/animations-context"
import { ROUTE_THEMES, type RouteTheme } from "@/lib/route-theme"

const navItems = [
  { href: "/", labelKey: "nav.hub", icon: Home, theme: "hub" as RouteTheme },
  { href: "/frog-tech", labelKey: "nav.opus", icon: Briefcase, theme: "opus" as RouteTheme },
  { href: "/artist", labelKey: "nav.artist", icon: Music, theme: "artist" as RouteTheme },
  { href: "/studies", labelKey: "nav.studies", icon: GraduationCap, theme: "studies" as RouteTheme },
  { href: "/venture-lab", labelKey: "nav.venturelab", icon: Rocket, theme: "venturelab" as RouteTheme },
  { href: "/parcours", labelKey: "nav.parcours", icon: GraduationCap, theme: "parcours" as RouteTheme },
]


export function Navigation() {
  const { animationsEnabled, toggleAnimations } = useAnimations()
  const [navHoverHref, setNavHoverHref] = useState<string | null>(null)
  const pathname = usePathname()
  const { theme, toggleTheme, routeTheme } = useTheme()
  const { language, toggleLanguage, t } = useLanguage()
  const currentTheme = ROUTE_THEMES[routeTheme]

  const logoLabel =
    routeTheme === "opus"
      ? t("nav.brandOpusStudio")
      : routeTheme === "artist"
        ? "Axiom"
        : routeTheme === "studies"
          ? t("nav.studies")
          : routeTheme === "venturelab"
            ? t("nav.brandVentureLab")
            : routeTheme === "parcours"
              ? t("nav.parcours")
              : t("nav.brandPortfolio")

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/20 bg-background/45 px-6 pb-4 pt-[max(1rem,env(safe-area-inset-top,0px))] backdrop-blur-xl supports-[backdrop-filter]:bg-background/25"
    >
      <nav className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group relative min-w-0 max-w-[42%] sm:max-w-none">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex min-w-0 max-w-[100%] items-center gap-2"
            >
              <div className="relative h-8 w-8 overflow-hidden">
                {routeTheme === "artist" ? (
                  <img
                    src="/axiom-mark.png"
                    alt=""
                    className="h-8 w-8 object-contain"
                  />
                ) : (
                  <>
                    <motion.div
                      className="absolute inset-0 rounded-lg bg-foreground"
                      animate={{
                        borderRadius: currentTheme.logoRadius,
                      }}
                      style={{
                        clipPath: currentTheme.logoClipPath,
                      }}
                      transition={{ duration: 0.5 }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-background font-bold text-sm">
                      {currentTheme.logoLetter}
                    </span>
                  </>
                )}
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={routeTheme}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className={`min-w-0 max-w-[min(46vw,9.5rem)] truncate font-medium text-foreground sm:max-w-none ${
                    routeTheme === "artist"
                      ? "font-mono text-[0.65rem] uppercase tracking-widest sm:text-xs"
                      : "text-sm sm:text-base"
                  }`}
                >
                  {logoLabel}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          </Link>

          {/* Navigation Links */}
          <LayoutGroup id="nav-pills">
            <div className="flex items-center gap-1 rounded-full bg-secondary/50 backdrop-blur-xl p-1 border border-border/50">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              const th = ROUTE_THEMES[item.theme]
              const isHovered = navHoverHref === item.href

              const labelColor = isActive
                ? "text-primary-foreground"
                : isHovered
                  ? "text-foreground"
                  : "text-muted-foreground"

              return (
                <Link key={item.href} href={item.href} className="relative">
                  <motion.div
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${labelColor}`}
                    onHoverStart={() => setNavHoverHref(item.href)}
                    onHoverEnd={() => setNavHoverHref(null)}
                    animate={{ scale: isHovered ? 1.04 : 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    {!isActive && (
                      <motion.div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 z-0"
                        initial={false}
                        animate={{
                          opacity: isHovered ? 1 : 0,
                          scale: isHovered ? 1 : 0.94,
                          borderRadius: th.selectorRadius,
                          boxShadow: isHovered
                            ? `0 0 28px color-mix(in oklch, ${th.glow} 45%, transparent), inset 0 1px 0 color-mix(in oklch, ${th.accent} 40%, transparent)`
                            : "0 0 0 transparent",
                        }}
                        transition={{
                          opacity: { type: "spring", stiffness: 380, damping: 32 },
                          scale: { type: "spring", stiffness: 380, damping: 32 },
                          borderRadius: {
                            type: "tween",
                            duration: 0.2,
                            ease: [0.22, 1, 0.36, 1],
                          },
                          boxShadow: { duration: 0.2 },
                        }}
                        style={{
                          background: `linear-gradient(165deg, color-mix(in oklch, ${th.accent} 38%, transparent) 0%, color-mix(in oklch, ${th.accent} 14%, transparent) 45%, transparent 100%)`,
                          border: `1px solid color-mix(in oklch, ${th.accent} 55%, transparent)`,
                        }}
                      />
                    )}

                    {isActive && (
                      <motion.div
                        layoutId="nav-pill"
                        layout
                        className="absolute inset-0 z-0 bg-primary"
                        initial={false}
                        animate={{
                          borderRadius: th.selectorRadius,
                        }}
                        transition={{
                          layout: { type: "spring", stiffness: 380, damping: 34 },
                          borderRadius: {
                            type: "tween",
                            duration: 0.42,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }}
                        style={{
                        }}
                      />
                    )}

                    {isActive && (
                      <motion.div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 z-[1]"
                        initial={false}
                        animate={{
                          opacity: isHovered ? 1 : 0,
                          scale: isHovered ? 1.01 : 1,
                          borderRadius: th.selectorRadius,
                        }}
                        transition={{
                          opacity: { type: "spring", stiffness: 400, damping: 32 },
                          scale: { type: "spring", stiffness: 400, damping: 32 },
                          borderRadius: {
                            type: "tween",
                            duration: 0.42,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }}
                        style={{
                          boxShadow: `0 0 0 2px color-mix(in oklch, ${th.accent} 85%, transparent), 0 0 26px color-mix(in oklch, ${th.glow} 55%, transparent)`,
                        }}
                      />
                    )}

                    <Icon
                      className="relative z-10 h-4 w-4 shrink-0"
                      style={{
                        color:
                          !isActive && isHovered
                            ? th.accent
                            : undefined,
                      }}
                    />
                    <span
                      className="relative z-10 hidden sm:block"
                      style={{
                        color:
                          !isActive && isHovered
                            ? th.accent
                            : undefined,
                      }}
                    >
                      {t(item.labelKey)}
                    </span>
                  </motion.div>
                </Link>
              )
            })}
            </div>
          </LayoutGroup>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <motion.button
              onClick={toggleLanguage}
              className="relative h-10 px-3 rounded-full bg-secondary/50 backdrop-blur-xl border border-border/50 flex items-center justify-center gap-1.5 text-foreground hover:bg-secondary transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={language === "en" ? t("nav.ariaLangToFrench") : t("nav.ariaLangToEnglish")}
            >
              <Languages className="h-4 w-4" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={language}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.15 }}
                  className="text-xs font-medium uppercase"
                >
                  {language}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {/* Animation Toggle */}
            <motion.button
              onClick={toggleAnimations}
              className={`relative h-10 w-10 rounded-full bg-secondary/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-secondary transition-colors ${animationsEnabled ? '' : 'opacity-60 grayscale'}`}
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.9 }}
              aria-label={
                animationsEnabled ? t("nav.ariaDisableAnimations") : t("nav.ariaEnableAnimations")
              }
            >
              <AnimatePresence mode="wait">
                {animationsEnabled ? (
                  <motion.div
                    key="sparkles-on"
                    initial={{ rotate: -90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: 90, scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sparkles className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="sparkles-off"
                    initial={{ rotate: 90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: -90, scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sparkles className="h-5 w-5 opacity-40 grayscale" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              className="relative h-10 w-10 rounded-full bg-secondary/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
              whileHover={{ scale: 1.1, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
              aria-label={theme === "dark" ? t("nav.ariaThemeToLight") : t("nav.ariaThemeToDark")}
            >
              <AnimatePresence mode="wait">
                {theme === "dark" ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: 90, scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: -90, scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </nav>
    </motion.header>
  )
}

export default Navigation
