"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { useTheme } from "@/contexts/theme-context"
import { useLanguage } from "@/contexts/language-context"

// Theme configuration for each section
const sections = [
  {
    label: "Hub",
    href: "/",
    letter: "P",
    themeKey: "hub" as const,
    color: "oklch(0.98 0 0)",
    glow: "oklch(0.7 0.15 250)",
  },
  {
    label: "Opus",
    href: "/opus",
    letter: "O",
    themeKey: "opus" as const,
    color: "oklch(0.75 0.18 200)",
    glow: "oklch(0.75 0.18 200)",
  },
  {
    label: "113xA",
    href: "/artist",
    letter: "X",
    themeKey: "artist" as const,
    color: "oklch(0.65 0.22 145)",
    glow: "oklch(0.65 0.22 145)",
  },
  {
    label: "Studies",
    href: "/studies",
    letter: "U",
    themeKey: "studies" as const,
    color: "oklch(0.75 0.15 65)",
    glow: "oklch(0.75 0.15 65)",
  },
  {
    label: "Venture Lab",
    href: "/venture-lab",
    letter: "V",
    themeKey: "venturelab" as const,
    color: "oklch(0.7 0.18 35)",
    glow: "oklch(0.7 0.18 35)",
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
          className="relative flex items-center justify-center rounded-xl cursor-pointer transition-all"
          style={{
            width: "80px",
            height: "80px",
            backgroundColor: section.color,
            "@media (max-width: 768px)": {
              width: "64px",
              height: "64px",
            },
            "@media (max-width: 640px)": {
              width: "56px",
              height: "56px",
            },
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={{
            boxShadow: isActive
              ? `0 0 30px ${section.glow}, inset 0 0 20px ${section.glow}`
              : "0 4px 20px rgba(0, 0, 0, 0.2)",
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Animated border glow for active state */}
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            animate={{
              border: isActive
                ? `2px solid ${section.glow}`
                : "2px solid transparent",
              opacity: isActive ? 1 : 0,
            }}
            transition={{ duration: 0.5 }}
          />

          {/* Letter/Icon */}
          <motion.span
            className="text-2xl md:text-3xl font-black text-background relative z-10"
            animate={{
              rotate: isActive ? 5 : 0,
            }}
            transition={{ duration: 0.4 }}
          >
            {section.letter}
          </motion.span>

          {/* Active indicator dot */}
          <motion.div
            className="absolute bottom-2 right-2 w-2 h-2 rounded-full z-20"
            style={{ backgroundColor: section.color }}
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
  const { routeTheme } = useTheme()
  const { t } = useLanguage()

  // Don't render footer on admin pages
  if (pathname?.startsWith("/admin")) {
    return null
  }

  // Determine active section
  const activeSection = sections.find((s) => s.href === pathname) || sections[0]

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
          boxShadow: `0 0 20px ${activeSection.glow}`,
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
              isActive={activeSection.href === section.href}
              index={index}
            />
          ))}
        </motion.div>

        {/* Footer Info */}
        <motion.div
          className="flex flex-col md:flex-row justify-between items-center gap-4 pt-6 border-t border-border/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <p className="text-xs md:text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Verrechia Alexandre. {t("footer.rights")}
          </p>
          <p className="text-xs md:text-sm text-muted-foreground">
            {t("footer.builtWith")}{" "}
            <span className="text-primary">Next.js</span>
            {" & "}
            <span className="text-primary">Framer Motion</span>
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
            animate={{ color: activeSection.color }}
            transition={{ duration: 0.5 }}
          >
            {activeSection.label}
          </motion.span>
        </motion.div>
      </div>
    </motion.footer>
  )
}
