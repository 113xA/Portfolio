"use client"

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
  type MotionValue,
} from "framer-motion"
import { useRef, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PageTransition } from "@/components/page-transition"
import { hubCards } from "@/content/hub"
import { useLanguage } from "@/contexts/language-context"
import { useResponsiveAnimation } from "@/hooks/useResponsiveAnimation"
import { useIsMobile } from "@/hooks/use-mobile"

type HubThemeConfig = {
  accent: string
  glow: string
  secondary: string
  borderRadius: string
  foreground: string
}

// Theme configurations with colors and styles (hub floating cards)
const themeConfigs: Record<string, HubThemeConfig> = {
  "/opus": {
    accent: "oklch(0.75 0.18 200)",
    glow: "oklch(0.75 0.18 200 / 0.2)",
    secondary: "oklch(0.6 0.15 210)",
    borderRadius: "0.75rem",
    foreground: "var(--foreground)",
  },
  "/artist": {
    accent: "oklch(0.65 0.22 145)",
    glow: "oklch(0.65 0.22 145 / 0.25)",
    secondary: "oklch(0.5 0.18 150)",
    borderRadius: "0",
    foreground: "var(--foreground)",
  },
  "/studies": {
    accent: "oklch(0.72 0.16 65)",
    glow: "oklch(0.72 0.16 65 / 0.2)",
    secondary: "oklch(0.6 0.14 55)",
    borderRadius: "0.5rem",
    foreground: "var(--foreground)",
  },
  "/venture-lab": {
    accent: "oklch(0.7 0.2 35)",
    glow: "oklch(0.7 0.2 35 / 0.2)",
    secondary: "oklch(0.65 0.18 45)",
    borderRadius: "0.25rem",
    foreground: "var(--foreground)",
  },
}

function renderOverlayLoop(
  isActive: boolean,
  overlayOpacity: number,
  themeConfig: HubThemeConfig,
  reducedMotion: boolean
) {
  if (!isActive) return null
  if (reducedMotion) {
    return (
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 100%, ${themeConfig.glow} 0%, transparent 70%)`,
          opacity: Math.min(1, overlayOpacity * 8),
        }}
      />
    )
  }
  return (
    <AnimatePresence>
      <motion.div
        key="loop"
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity, repeatType: "loop" }}
        style={{
          background: `radial-gradient(ellipse at 50% 100%, ${themeConfig.glow} 0%, transparent 70%)`,
        }}
      />
    </AnimatePresence>
  )
}

const KINETIC_LETTER_FILTER =
  "drop-shadow(0 0 28px oklch(0.75 0.18 200 / 0.55)) drop-shadow(0 0 48px oklch(0.65 0.22 145 / 0.4)) drop-shadow(0 0 40px oklch(0.72 0.16 65 / 0.35)) drop-shadow(0 0 36px oklch(0.7 0.2 35 / 0.4))"

const KINETIC_LETTER_TEXT_SHADOW =
  "0 0 42px oklch(0.75 0.18 200 / 0.45), 0 0 72px oklch(0.65 0.22 145 / 0.3), 0 0 56px oklch(0.72 0.16 65 / 0.28), 0 0 48px oklch(0.7 0.2 35 / 0.32)"

function KineticLetter({
  letter,
  index,
  letterCount,
  springX,
  springY,
  animationsEnabled,
  enableMouseTracking,
  isMobile,
  durationMultiplier,
}: {
  letter: string
  index: number
  letterCount: number
  springX: MotionValue<number>
  springY: MotionValue<number>
  animationsEnabled: boolean
  enableMouseTracking: boolean
  isMobile: boolean
  durationMultiplier: number
}) {
  const x = useTransform(springX, (xv) => xv * (0.5 + index * 0.15))
  const y = useTransform(springY, (yv) => yv * Math.sin((index / letterCount) * Math.PI))

  const letterClass =
    "text-fluid-6xl md:text-fluid-7xl lg:text-fluid-8xl font-light tracking-tighter resize-smooth"
  const letterStyle = {
    color: "var(--foreground)",
    display: "inline-block" as const,
    margin: "0 0.2em",
    filter: KINETIC_LETTER_FILTER,
    textShadow: KINETIC_LETTER_TEXT_SHADOW,
  }

  if (!animationsEnabled) {
    return (
      <span className={letterClass} style={letterStyle}>
        {letter}
      </span>
    )
  }

  const motionStyle =
    enableMouseTracking && !isMobile
      ? { ...letterStyle, x, y }
      : { ...letterStyle, x: 0, y: 0 }

  return (
    <motion.span
      className={letterClass}
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.8 * durationMultiplier,
        delay: index * 0.05,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      style={motionStyle}
    >
      {letter}
    </motion.span>
  )
}

function KineticTypography() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const isMobile = useIsMobile()
  const { enableMouseTracking, durationMultiplier } = useResponsiveAnimation()

  const springConfig = { damping: 25, stiffness: 150 }
  const springX = useSpring(mouseX, springConfig)
  const springY = useSpring(mouseY, springConfig)

  useEffect(() => {
    // Only enable mouse tracking on desktop
    if (isMobile || !enableMouseTracking) {
      return
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        mouseX.set((e.clientX - centerX) / 20)
        mouseY.set((e.clientY - centerY) / 20)
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [mouseX, mouseY, isMobile, enableMouseTracking])

  const letters = "VERRECHIA".split("")
  // Animation control: force theme mode, add toggle
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<boolean>).detail
      if (typeof d === "boolean") setAnimationsEnabled(d)
    }
    window.addEventListener("toggleAnimations", handler as EventListener)
    return () => window.removeEventListener("toggleAnimations", handler as EventListener)
  }, [])
  const mode = "theme"

  return (
    <div ref={containerRef} className="relative isolate z-0 w-full overflow-visible py-6 md:py-10">
      {mode === "theme" && (
        <div
          className="pointer-events-none absolute -inset-[min(20vw,120px)] -z-10 overflow-visible"
          aria-hidden
        >
          {/* Soft column washes — sit behind glyphs; do not clip the title halo */}
          <div className="absolute left-0 top-1/2 h-[140%] w-1/3 -translate-y-1/2 bg-[oklch(0.75_0.18_200/0.06)] blur-3xl" />
          <div className="absolute left-1/3 top-1/2 h-[140%] w-1/3 -translate-y-1/2 bg-[oklch(0.65_0.22_145/0.06)] blur-3xl" />
          <div className="absolute left-2/3 top-1/2 h-[140%] w-1/3 -translate-y-1/2 bg-[oklch(0.75_0.15_65/0.06)] blur-3xl" />
          <div className="absolute right-0 top-1/2 h-[140%] w-1/4 -translate-y-1/2 bg-[oklch(0.7_0.18_35/0.06)] blur-3xl" />
        </div>
      )}
      <div className="relative z-10 flex flex-nowrap justify-center gap-2 md:gap-4 lg:gap-6">
        {letters.map((letter, i) => (
          <KineticLetter
            key={i}
            letter={letter}
            index={i}
            letterCount={letters.length}
            springX={springX}
            springY={springY}
            animationsEnabled={animationsEnabled}
            enableMouseTracking={enableMouseTracking}
            isMobile={isMobile}
            durationMultiplier={durationMultiplier}
          />
        ))}
      </div>
    </div>
  )
}

function FloatingCard({
  title,
  subtitle,
  href,
  index,
}: {
  title: string
  subtitle: string
  href: string
  index: number
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const { t } = useLanguage()
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const {
    enable3D,
    durationMultiplier,
    overlayOpacity,
    prefersReducedMotion,
  } = useResponsiveAnimation()
  const isMobile = useIsMobile()

  const springConfig = { damping: 20, stiffness: 300 }
  const springRotateX = useSpring(rotateX, springConfig)
  const springRotateY = useSpring(rotateY, springConfig)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current || !enable3D) return
    const rect = cardRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    rotateY.set((e.clientX - centerX) / 10)
    rotateX.set(-(e.clientY - centerY) / 10)
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    setIsHovered(false)
  }

  const themeConfig = themeConfigs[href] || themeConfigs["/opus"]

  // For mobile scroll animation
  const [autoAnimate, setAutoAnimate] = useState(false);

  useEffect(() => {
    if (!isMobile) return;
    // Listen for custom event from ParallaxSection
    const handler = (e: CustomEvent) => {
      if (e.detail === index) setAutoAnimate(true);
      else setAutoAnimate(false);
    };
    window.addEventListener("card-center", handler as EventListener);
    return () => window.removeEventListener("card-center", handler as EventListener);
  }, [isMobile, index]);

  return (
    <motion.div
      ref={cardRef}
      className="group relative mx-auto my-auto flex h-[min(22rem,72svh)] w-[min(100%,calc(100vw-1.5rem))] max-w-[26.25rem] cursor-pointer items-center justify-center overflow-hidden rounded-3xl border border-border/50 bg-card resize-smooth md:h-[23.75rem] md:max-w-none md:w-[32.5rem]"
      initial={{ opacity: 0, y: 80, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.8 * durationMultiplier,
        delay: 0.6 + index * 0.2,
        ease: [0.25, 0.46, 0.45, 0.94] as const,
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: enable3D ? 1000 : 0,
      }}
    >
      <Link href={href} className="w-full h-full">
        <motion.div
          className="relative w-full h-full rounded-3xl bg-card border border-border/50 overflow-hidden cursor-pointer resize-smooth flex flex-col"
          style={{
            rotateX: enable3D ? springRotateX : 0,
            rotateY: enable3D ? springRotateY : 0,
            transformStyle: enable3D ? "preserve-3d" : "flat",
            boxShadow: enable3D ? `0 0 40px 0 ${themeConfig.glow}` : undefined,
            border: `2px solid ${isHovered || autoAnimate ? themeConfig.accent : 'rgba(0,0,0,0.1)'}`,
          }}
          animate={{
            borderRadius: isHovered || autoAnimate ? themeConfig.borderRadius : "1.5rem",
            borderColor: isHovered || autoAnimate ? themeConfig.accent : undefined,
          }}
          whileHover={{ scale: isMobile ? 1 : 1.02 }}
          transition={{ duration: 0.4 * durationMultiplier }}
        >
          {renderOverlayLoop(
            isHovered || autoAnimate,
            overlayOpacity,
            themeConfig,
            prefersReducedMotion
          )}

          {/* Glow effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={
              isMobile && autoAnimate && !prefersReducedMotion
                ? { opacity: [0.7, 1, 0.7] }
                : { opacity: isHovered || autoAnimate ? 1 : 0 }
            }
            transition={
              isMobile && autoAnimate && !prefersReducedMotion
                ? { duration: 2, repeat: Infinity, repeatType: "loop" }
                : { duration: 0.5 * durationMultiplier }
            }
            style={{ boxShadow: `inset 0 0 80px ${themeConfig.glow}` }}
          />

          <div className="relative z-10 h-full flex flex-col justify-between p-4 md:p-6 lg:p-8 sm:p-6 sm:justify-center sm:items-center">
            <div className="w-full flex flex-col items-center justify-center">
              <motion.div
                className="w-12 h-12 rounded-full flex items-center justify-center mb-6 border transition-all duration-500 mx-auto"
                animate={
                  isMobile && autoAnimate && !prefersReducedMotion
                    ? { scale: [1, 1.08, 1], rotate: [0, 15, 0] }
                    : {
                        backgroundColor: isHovered || autoAnimate ? themeConfig.glow : "oklch(0.98 0 0 / 0.1)",
                        borderColor: isHovered || autoAnimate ? themeConfig.accent : "transparent",
                        borderRadius: isHovered || autoAnimate ? themeConfig.borderRadius : "50%",
                      }
                }
                whileHover={{ scale: 1.1, rotate: 90 }}
                transition={
                  isMobile && autoAnimate && !prefersReducedMotion
                    ? { duration: 2, repeat: Infinity, repeatType: "loop" }
                    : { duration: 0.3 * durationMultiplier }
                }
              >
                <ArrowUpRight
                  className="w-5 h-5 transition-colors duration-500"
                  style={{ color: isHovered || autoAnimate ? themeConfig.accent : undefined }}
                />
              </motion.div>
              <motion.h3
                className="text-4xl font-light mb-4 transition-colors duration-500 resize-smooth text-center"
                style={{
                  color: themeConfig.foreground,
                  textShadow: `0 0 32px rgba(0,0,0,0.18), 0 0 64px ${themeConfig.accent}, 0 0 32px #fff`,
                  background: `linear-gradient(90deg, ${themeConfig.accent} 0%, transparent 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'inherit',
                }}
                animate={
                  isMobile && autoAnimate && !prefersReducedMotion
                    ? { scale: [1, 1.08, 1], textShadow: `0 0 32px ${themeConfig.accent}, 0 0 64px #fff` }
                    : {}
                }
                transition={
                  isMobile && autoAnimate && !prefersReducedMotion
                    ? { duration: 2, repeat: Infinity, repeatType: "loop" }
                    : {}
                }
              >
                {title}
              </motion.h3>
              <p className="text-muted-foreground text-base text-center">{subtitle}</p>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm group-hover:text-foreground transition-colors justify-center">
              <span>{t("hub.explore")}</span>
              <motion.div
                initial={{ x: 0 }}
                animate={
                  isMobile && autoAnimate && !prefersReducedMotion
                    ? { x: [0, 5, 0] }
                    : { x: isHovered || autoAnimate ? 5 : 0 }
                }
                transition={
                  isMobile && autoAnimate && !prefersReducedMotion
                    ? { duration: 2, repeat: Infinity, repeatType: "loop" }
                    : { duration: 0.3 * durationMultiplier }
                }
              >
                <ArrowUpRight className="w-4 h-4" />
              </motion.div>
            </div>
          </div>

          {/* Bottom accent bar */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-1"
            initial={{ scaleX: 0 }}
            animate={
              isMobile && autoAnimate && !prefersReducedMotion
                ? { scaleX: [1, 1.1, 1], backgroundColor: themeConfig.accent }
                : {
                    scaleX: isHovered || autoAnimate ? 1 : 0,
                    backgroundColor: themeConfig.accent,
                  }
            }
            transition={
              isMobile && autoAnimate && !prefersReducedMotion
                ? { duration: 2, repeat: Infinity, repeatType: "loop" }
                : { duration: 0.5 * durationMultiplier, ease: [0.23, 1, 0.32, 1] as const }
            }
            style={{
              transformOrigin: "left",
              boxShadow: isHovered || autoAnimate ? `0 0 30px ${themeConfig.accent}` : "none",
            }}
          />
        </motion.div>
      </Link>
    </motion.div>
  )
}

function ParallaxSection() {
  const ref = useRef<HTMLDivElement>(null)
  const scrollY = useMotionValue(0)
  const { t } = useLanguage()
  const isMobile = useIsMobile()

  useEffect(() => {
    const handleScroll = () => {
      scrollY.set(window.scrollY)
      if (!isMobile) return;
      const cards = document.querySelectorAll('.group.relative.resize-smooth');
      let centerIdx = -1;
      let minDist = Infinity;
      cards.forEach((card, idx) => {
        const rect = card.getBoundingClientRect();
        const centerY = window.innerHeight / 2;
        const dist = Math.abs(rect.top + rect.height / 2 - centerY);
        if (dist < minDist) {
          minDist = dist;
          centerIdx = idx;
        }
      });
      window.dispatchEvent(new CustomEvent('card-center', { detail: centerIdx }));
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [scrollY, isMobile])

  const y1 = useTransform(scrollY, [0, 1000], [0, -150])
  const y2 = useTransform(scrollY, [0, 1000], [0, -80])
  const opacity = useTransform(scrollY, [0, 400], [1, 0])

  return (
    <div
      ref={ref}
      className="relative flex min-h-[100svh] min-h-dvh flex-col items-center justify-center px-4 pt-24 pb-12 md:pt-28 md:pb-16 lg:pt-32"
    >
      <motion.div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ y: y1 }}
      >
        <div className="absolute top-20 left-10 h-64 w-64 rounded-full bg-foreground/5 blur-3xl" />
        <div className="absolute bottom-40 right-20 h-96 w-96 rounded-full bg-foreground/3 blur-3xl" />
      </motion.div>

      <motion.div
        style={{ opacity }}
        className="relative z-30 mx-auto mb-16 w-full max-w-6xl overflow-visible px-2 py-6 text-center md:py-8"
      >
        <motion.p
          className="text-muted-foreground text-sm md:text-base tracking-widest uppercase mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {t("hub.heroTagline")}
        </motion.p>
        <KineticTypography />
        <motion.p
          className="text-muted-foreground text-sm md:text-base lg:text-lg mt-6 max-w-xl mx-auto px-fluid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {t("hub.heroSubtitle")}
        </motion.p>
      </motion.div>

      <div className="relative z-10 w-full max-w-[100vw] overflow-x-hidden">
        <motion.div
          className="flex min-h-[100svh] min-h-dvh w-screen max-w-none flex-col flex-wrap items-stretch justify-center gap-8 md:flex-row md:gap-12"
          style={{ y: y2 }}
        >
        {hubCards.map((card, index) => (
          <FloatingCard
            key={card.id}
            title={card.titleKey ? t(card.titleKey) : card.displayTitle ?? ""}
            subtitle={t(`hub.cardSubtitle.${card.id}`)}
            href={card.href}
            index={index}
          />
        ))}
        </motion.div>
      </div>

      <motion.div
        className="pointer-events-none absolute bottom-[max(3rem,env(safe-area-inset-bottom,0px)+2rem)] left-1/2 z-40 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.div
          className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <motion.div className="w-1 h-2 rounded-full bg-muted-foreground/50" />
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function HubPage() {
  const { t } = useLanguage()
  return (
    <PageTransition>
      <div className="min-h-[100svh] min-h-dvh bg-background">
        <ParallaxSection />
        <section className="py-16 md:py-24 lg:py-32 px-fluid">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h2
              className="text-3xl md:text-5xl lg:text-6xl font-light text-foreground mb-6 md:mb-8 resize-smooth"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {t("hub.bottomTitle")}
            </motion.h2>
            <motion.p
              className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {t("hub.bottomBody")}
            </motion.p>
            <motion.div
              className="mt-10 flex justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <Link
                href="/parcours"
                className="inline-flex items-center gap-2 rounded-full border border-border/60 px-6 py-3 text-sm text-foreground hover:bg-foreground/5 transition-colors"
              >
                <span>{t("hub.parcoursCta")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
