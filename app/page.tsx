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
import { useAnimations } from "@/contexts/animations-context"
import { useResponsiveAnimation } from "@/hooks/useResponsiveAnimation"
import { useIsMobile } from "@/hooks/use-mobile"
import { useCmsPage } from "@/hooks/useCmsPage"
import { ROUTE_THEMES, getRouteThemeFromPath } from "@/lib/route-theme"

function renderOverlayLoop(
  isActive: boolean,
  overlayOpacity: number,
  themeConfig: { glow: string },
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

const HUB_TITLE = "VERRECHIA"

const TITLE_GLOW =
  "drop-shadow(0 0 20px oklch(0.75 0.18 200 / 0.45)) drop-shadow(0 0 36px oklch(0.65 0.22 145 / 0.28)) drop-shadow(0 0 28px oklch(0.72 0.16 65 / 0.22))"

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function HubTitleLetter({
  letter,
  index,
  mid,
  letterCount,
  followPointer,
  groupX,
  groupY,
  animationsEnabled,
  prefersReducedMotion,
  durationMultiplier,
}: {
  letter: string
  index: number
  mid: number
  letterCount: number
  followPointer: boolean
  groupX: MotionValue<number>
  groupY: MotionValue<number>
  animationsEnabled: boolean
  prefersReducedMotion: boolean
  durationMultiplier: number
}) {
  const letterClass =
    "text-fluid-kinetic md:text-fluid-6xl lg:text-fluid-7xl xl:text-fluid-8xl font-light tracking-tight md:tracking-tighter mx-[0.04em] sm:mx-[0.08em] md:mx-[0.12em] lg:mx-[0.2em] inline-block will-change-transform"

  const wave = Math.sin((index / Math.max(letterCount - 1, 1)) * Math.PI)
  const lx = useTransform(groupX, (x) =>
    followPointer ? x * 0.11 * (index - mid) : 0
  )
  const ly = useTransform(groupY, (y) =>
    followPointer ? y * (0.07 + 0.05 * wave) : 0
  )

  const style = {
    color: "var(--foreground)",
    filter: TITLE_GLOW,
    textShadow:
      "0 0 36px oklch(0.75 0.18 200 / 0.2), 0 0 56px oklch(0.65 0.22 145 / 0.15)",
  } as const

  if (!animationsEnabled) {
    return (
      <span className={letterClass} style={style}>
        {letter}
      </span>
    )
  }

  if (prefersReducedMotion) {
    return (
      <motion.span
        className={letterClass}
        style={style}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.2 * durationMultiplier,
          delay: index * 0.028,
        }}
      >
        {letter}
      </motion.span>
    )
  }

  return (
    <motion.span
      className={letterClass}
      style={followPointer ? { ...style, x: lx, y: ly } : style}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 90,
        damping: 16,
        mass: 0.85,
        delay: index * 0.038 * durationMultiplier,
      }}
    >
      {letter}
    </motion.span>
  )
}

function HubHeroTitle() {
  const cms = useCmsPage("hub")
  const heroBrand = cms("hub.heroBrand", HUB_TITLE)
  const rootRef = useRef<HTMLDivElement>(null)
  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const { animationsEnabled } = useAnimations()
  const isMobile = useIsMobile()
  const {
    enableMouseTracking,
    durationMultiplier,
    prefersReducedMotion,
  } = useResponsiveAnimation()

  const followPointer =
    enableMouseTracking && !isMobile && !prefersReducedMotion

  const moveSpring = { stiffness: 140, damping: 24, mass: 0.55 }
  const groupX = useSpring(targetX, moveSpring)
  const groupY = useSpring(targetY, moveSpring)

  const rotateY = useTransform(groupX, (x) => (followPointer ? x * 0.09 : 0))
  const rotateX = useTransform(groupY, (y) => (followPointer ? -y * 0.065 : 0))

  useEffect(() => {
    if (!followPointer) {
      targetX.set(0)
      targetY.set(0)
      return
    }

    const onMove = (e: MouseEvent) => {
      const el = rootRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      const maxX = Math.min(56, r.width * 0.22)
      const maxY = Math.min(40, r.height * 0.35)
      targetX.set(clamp(px * 2, -1, 1) * maxX)
      targetY.set(clamp(py * 2, -1, 1) * maxY)
    }

    const onLeave = () => {
      targetX.set(0)
      targetY.set(0)
    }

    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseleave", onLeave)
    return () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseleave", onLeave)
    }
  }, [followPointer, targetX, targetY])

  useEffect(() => {
    // Reset spring targets whenever animation mode flips to avoid stale transform state.
    targetX.set(0)
    targetY.set(0)
  }, [animationsEnabled, targetX, targetY])

  const letters = heroBrand.split("")
  const mid = (letters.length - 1) / 2

  return (
    <div
      ref={rootRef}
      className="relative isolate z-0 w-full min-h-[3.5rem] overflow-visible py-6 md:min-h-[4rem] md:py-10"
    >
      <div
        className="pointer-events-none absolute -inset-[min(20vw,120px)] -z-10 overflow-visible"
        aria-hidden
      >
        <div className="absolute left-0 top-1/2 h-[140%] w-1/3 -translate-y-1/2 bg-[oklch(0.75_0.18_200/0.06)] blur-3xl" />
        <div className="absolute left-1/3 top-1/2 h-[140%] w-1/3 -translate-y-1/2 bg-[oklch(0.65_0.22_145/0.06)] blur-3xl" />
        <div className="absolute left-2/3 top-1/2 h-[140%] w-1/3 -translate-y-1/2 bg-[oklch(0.75_0.15_65/0.06)] blur-3xl" />
        <div className="absolute right-0 top-1/2 h-[140%] w-1/4 -translate-y-1/2 bg-[oklch(0.7_0.18_35/0.06)] blur-3xl" />
      </div>

      <div
        className="relative z-10 mx-auto [perspective:min(88vw,56rem)]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <motion.div
          key={`hub-title-${heroBrand}-${animationsEnabled}-${prefersReducedMotion}`}
          className="flex max-w-[100%] flex-nowrap justify-center px-1 [transform-style:preserve-3d] md:gap-4 lg:gap-6"
          style={{
            x: followPointer ? groupX : 0,
            y: followPointer ? groupY : 0,
            rotateX: followPointer ? rotateX : 0,
            rotateY: followPointer ? rotateY : 0,
          }}
        >
          {letters.map((letter, i) => (
            <HubTitleLetter
              key={`${letter}-${i}`}
              letter={letter}
              index={i}
              mid={mid}
              letterCount={letters.length}
              followPointer={followPointer}
              groupX={groupX}
              groupY={groupY}
              animationsEnabled={animationsEnabled}
              prefersReducedMotion={prefersReducedMotion}
              durationMultiplier={durationMultiplier}
            />
          ))}
        </motion.div>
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
  const [isHoverMatured, setIsHoverMatured] = useState(false)
  const { animationsEnabled } = useAnimations()
  const { t } = useLanguage()
  const cms = useCmsPage("hub")
  const exploreLabel = cms("hub.explore", t("hub.explore"))
  const {
    enable3D,
    durationMultiplier,
    overlayOpacity,
    prefersReducedMotion,
  } = useResponsiveAnimation()
  const isMobile = useIsMobile()

  const handleMouseLeave = () => {
    setIsHovered(false)
    setIsHoverMatured(false)
  }

  const routeTheme = getRouteThemeFromPath(href)
  const routeVisual = ROUTE_THEMES[routeTheme]
  const themeConfig = {
    accent: routeVisual.accent,
    glow: routeVisual.glow,
    borderRadius: routeVisual.cardRadius,
    foreground: "var(--foreground)",
  }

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

  useEffect(() => {
    if (!isHovered) {
      setIsHoverMatured(false)
      return
    }
    const timer = window.setTimeout(() => {
      setIsHoverMatured(true)
    }, 420)
    return () => window.clearTimeout(timer)
  }, [isHovered])

  useEffect(() => {
    if (animationsEnabled) return
    // Hard reset card motion state when animations are toggled off.
    setIsHovered(false)
    setAutoAnimate(false)
    setIsHoverMatured(false)
  }, [animationsEnabled])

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
            transformStyle: enable3D ? "preserve-3d" : "flat",
            boxShadow: enable3D ? `0 0 40px 0 ${themeConfig.glow}` : undefined,
            border: `2px solid ${isHovered || autoAnimate ? themeConfig.accent : "rgba(0,0,0,0.1)"}`,
          }}
          animate={{
            borderRadius: "1.5rem",
            borderColor: isHovered || autoAnimate ? themeConfig.accent : undefined,
            boxShadow:
              isHoverMatured || autoAnimate
                ? `0 0 0 1px ${themeConfig.accent}, inset 0 0 0 1px ${themeConfig.accent}`
                : enable3D
                  ? `0 0 40px 0 ${themeConfig.glow}`
                  : "none",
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
                style={{
                  clipPath: routeVisual.cardClipPath,
                }}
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
              <span>{exploreLabel}</span>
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
  const cms = useCmsPage("hub")
  const tx = (key: string) => cms(key, t(key))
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
          {tx("hub.heroTagline")}
        </motion.p>
        <HubHeroTitle />
        <motion.p
          className="text-muted-foreground text-sm md:text-base lg:text-lg mt-6 max-w-xl mx-auto px-fluid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {tx("hub.heroSubtitle")}
        </motion.p>
      </motion.div>

      {/* overflow-x-hidden would force overflow-y to clip (CSS), flattening card tops under parallax. */}
      <div className="relative z-10 w-full min-w-0 max-w-full">
        <motion.div
          className="flex min-h-[100svh] min-h-dvh w-full max-w-none flex-col flex-wrap items-stretch justify-center gap-8 md:flex-row md:gap-12"
          style={{ y: y2 }}
        >
        {hubCards.map((card, index) => (
          <FloatingCard
            key={card.id}
            title={card.titleKey ? tx(card.titleKey) : card.displayTitle ?? ""}
            subtitle={tx(`hub.cardSubtitle.${card.id}`)}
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
  const cms = useCmsPage("hub")
  const tx = (key: string) => cms(key, t(key))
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
              {tx("hub.bottomTitle")}
            </motion.h2>
            <motion.p
              className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {tx("hub.bottomBody")}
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
                <span>{tx("hub.parcoursCta")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
