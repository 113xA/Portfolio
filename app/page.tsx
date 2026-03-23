"use client"
"use client"

import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion"
import { useRef, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PageTransition } from "@/components/page-transition"
import { hubContent } from "@/content/hub"
import { useLanguage } from "@/contexts/language-context"
import { useResponsiveAnimation } from "@/hooks/useResponsiveAnimation"
import { useIsMobile } from "@/hooks/use-mobile"

// Theme configurations with colors and styles
const themeConfigs: Record<string, {
  accent: string
  glow: string
  secondary: string
  borderRadius: string
}> = {
  "/opus": {
    accent: "oklch(0.75 0.18 200)",
    glow: "oklch(0.75 0.18 200 / 0.2)",
    secondary: "oklch(0.6 0.15 210)",
    borderRadius: "0.75rem",
  },
  "/artist": {
    accent: "oklch(0.65 0.22 145)",
    glow: "oklch(0.65 0.22 145 / 0.25)",
    secondary: "oklch(0.5 0.18 150)",
    borderRadius: "0",
  },
  "/studies": {
    accent: "oklch(0.72 0.16 65)",
    glow: "oklch(0.72 0.16 65 / 0.2)",
    secondary: "oklch(0.6 0.14 55)",
    borderRadius: "0.5rem",
  },
  "/venture-lab": {
    accent: "oklch(0.7 0.2 35)",
    glow: "oklch(0.7 0.2 35 / 0.2)",
    secondary: "oklch(0.65 0.18 45)",
    borderRadius: "0.25rem",
  },
}

// OPUS: Liquid tendrils and geometric shapes
function OpusOverlay({ isHovered, overlayOpacity }: { isHovered: boolean; overlayOpacity: number }) {
  return (
    <AnimatePresence>
      {isHovered && (
        <>
          {/* Liquid border glow */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              background: `radial-gradient(ellipse at 50% 100%, oklch(0.75 0.18 200 / ${overlayOpacity * 1.5}) 0%, transparent 70%)`,
            }}
          />

          {/* Floating geometric shapes */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute pointer-events-none"
              initial={{
                opacity: 0,
                scale: 0,
                x: "50%",
                y: "100%",
              }}
              animate={{
                opacity: [0, 0.6, 0.4],
                scale: [0, 1, 0.8],
                x: `${20 + i * 12}%`,
                y: `${70 - i * 15}%`,
                rotate: [0, 180 + i * 30],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                duration: 1.2,
                delay: i * 0.08,
                ease: [0.23, 1, 0.32, 1],
              }}
              style={{
                width: 12 + i * 4,
                height: 12 + i * 4,
                border: `1px solid oklch(0.75 0.18 200 / ${0.4 - i * 0.05})`,
                borderRadius: i % 2 === 0 ? "2px" : "50%",
              }}
            />
          ))}

          {/* Cyan tendrils emerging from bottom */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            {[...Array(5)].map((_, i) => (
              <motion.path
                key={i}
                d={`M ${50 + i * 15} 420 Q ${40 + i * 20} ${350 - i * 20} ${30 + i * 25} ${280 - i * 30}`}
                fill="none"
                stroke="oklch(0.75 0.18 200)"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.5 }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
              />
            ))}
          </svg>
        </>
      )}
    </AnimatePresence>
  )
}

// Artist: Noise, scanlines, glitch particles
function ArtistOverlay({ isHovered, overlayOpacity }: { isHovered: boolean; overlayOpacity: number }) {
  return (
    <AnimatePresence>
      {isHovered && (
        <>
          {/* Noise texture */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Scanlines */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity * 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              backgroundImage: `repeating-linear-gradient(
                0deg,
                transparent,
                transparent 2px,
                oklch(0.65 0.22 145 / ${overlayOpacity}) 2px,
                oklch(0.65 0.22 145 / ${overlayOpacity}) 4px
              )`,
            }}
          />

          {/* Glitch particles emerging */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute pointer-events-none"
              initial={{
                opacity: 0,
                x: 50 + getDeterministicValue(i) * 200,
                y: 420,
                scaleX: 1,
              }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: [
                  50 + getDeterministicValue(i) * 200,
                  30 + getDeterministicValue(i + 1) * 250,
                  20 + getDeterministicValue(i + 2) * 280,
                ],
                y: [420, 300 - i * 20, 100 - i * 10],
                scaleX: [1, 3, 1],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.5,
                delay: i * 0.05,
                ease: "easeOut",
                times: [0, 0.3, 0.7, 1],
              }}
              style={{
                width: 2 + getDeterministicValue(i) * 4,
                height: 8 + getDeterministicValue(i) * 16,
                backgroundColor: `oklch(0.65 0.22 145 / ${0.6 + getDeterministicValue(i) * 0.4})`,
              }}
            />
          ))}

          {/* Green glow from bottom */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              background: `linear-gradient(to top, oklch(0.65 0.22 145 / 0.2), transparent)`,
            }}
          />
        </>
      )}
    </AnimatePresence>
  )
}

// Studies: Parchment texture, golden ink wisps
function StudiesOverlay({ isHovered, overlayOpacity }: { isHovered: boolean; overlayOpacity: number }) {
  return (
    <AnimatePresence>
      {isHovered && (
        <>
          {/* Parchment texture */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.04' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paper)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Warm gradient overlay */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              background: `radial-gradient(ellipse at 30% 80%, oklch(0.72 0.16 65 / ${overlayOpacity * 1.2}) 0%, transparent 60%)`,
            }}
          />

          {/* Golden ink wisps flowing upward */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            {[...Array(4)].map((_, i) => (
              <motion.path
                key={i}
                d={`M ${60 + i * 50} 420
                   C ${50 + i * 40} 380, ${70 + i * 45} 340, ${45 + i * 55} 300
                   C ${30 + i * 50} 260, ${60 + i * 40} 220, ${40 + i * 60} 180`}
                fill="none"
                stroke={`oklch(0.72 0.16 65 / ${0.4 - i * 0.08})`}
                strokeWidth={2 - i * 0.3}
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: 1.2, delay: i * 0.15, ease: [0.23, 1, 0.32, 1] }}
              />
            ))}
          </svg>

          {/* Floating golden dots like dust */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full pointer-events-none"
              initial={{
                opacity: 0,
                x: 40 + i * 30,
                y: 400,
                scale: 0,
              }}
              animate={{
                opacity: [0, 0.8, 0.4],
                x: 30 + i * 35 + Math.sin(i) * 20,
                y: [400, 200 - i * 25],
                scale: [0, 1, 0.6],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                duration: 2,
                delay: i * 0.1,
                ease: "easeOut",
              }}
              style={{
                width: 4 + i % 3 * 2,
                height: 4 + i % 3 * 2,
                backgroundColor: `oklch(0.72 0.16 65 / ${0.6 - i * 0.05})`,
                boxShadow: `0 0 8px oklch(0.72 0.16 65 / 0.4)`,
              }}
            />
          ))}
        </>
      )}
    </AnimatePresence>
  )
}

// Venture Lab: Rocket trails, energy pulses
function VentureLabOverlay({ isHovered, overlayOpacity }: { isHovered: boolean; overlayOpacity: number }) {
  return (
    <AnimatePresence>
      {isHovered && (
        <>
          {/* Dynamic gradient background */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: overlayOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              background: `
                radial-gradient(ellipse at 70% 90%, oklch(0.7 0.2 35 / ${overlayOpacity * 1.5}) 0%, transparent 50%),
                radial-gradient(ellipse at 30% 70%, oklch(0.65 0.18 45 / ${overlayOpacity}) 0%, transparent 40%)
              `,
            }}
          />

          {/* Rocket trail lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            {[...Array(6)].map((_, i) => (
              <motion.line
                key={i}
                x1={80 + i * 35}
                y1={420}
                x2={60 + i * 40}
                y2={150 - i * 20}
                stroke={`oklch(0.7 0.2 35 / ${0.5 - i * 0.06})`}
                strokeWidth={3 - i * 0.4}
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.08,
                  ease: [0.23, 1, 0.32, 1],
                }}
              />
            ))}
          </svg>

          {/* Energy particles shooting upward */}
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute pointer-events-none"
              initial={{
                opacity: 0,
                x: 60 + i * 25,
                y: 420,
                scale: 0,
              }}
              animate={{
                opacity: [0, 1, 0.8, 0],
                x: [60 + i * 25, 50 + i * 28, 40 + i * 30],
                y: [420, 280 - i * 15, 120 - i * 10],
                scale: [0, 1.2, 0.8, 0],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                duration: 1,
                delay: i * 0.06,
                ease: "easeOut",
                times: [0, 0.3, 0.7, 1],
              }}
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                backgroundColor: i % 2 === 0
                  ? "oklch(0.7 0.2 35)"
                  : "oklch(0.65 0.18 45)",
                boxShadow: `0 0 12px oklch(0.7 0.2 35 / 0.6)`,
              }}
            />
          ))}

          {/* Pulsing rings at bottom */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
              initial={{ width: 20, height: 10, opacity: 0 }}
              animate={{
                width: [20, 200 + i * 40],
                height: [10, 50 + i * 15],
                opacity: [0.6, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.5,
                delay: i * 0.3,
                ease: "easeOut",
              }}
              style={{
                border: `1px solid oklch(0.7 0.2 35 / 0.4)`,
              }}
            />
          ))}
        </>
      )}
    </AnimatePresence>
  )
}

// Helper for looping overlay animation
function renderOverlayLoop(
  isActive: boolean,
  overlayOpacity: number,
  themeConfig: { accent: string; glow: string; secondary: string; borderRadius: string }
) {
  // Use overlays as before, but add loop for mobile autoAnimate
  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "loop" }}
          style={{
            background: `radial-gradient(ellipse at 50% 100%, ${themeConfig.glow} 0%, transparent 70%)`,
          }}
        />
      )}
    </AnimatePresence>
  )
}

function getDeterministicValue(i: number, seed: number = 0): number {
  return ((i + 1) * 17 + seed * 13) % 100 / 100;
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
    const handler = () => setAnimationsEnabled((v) => !v);
    window.addEventListener('toggleAnimations', handler);
    return () => window.removeEventListener('toggleAnimations', handler);
  }, []);
  const mode = "theme";
  // Gradient colors for title: use subpage colors in order
  const gradientColors = [
    themeConfigs["/opus"].accent,
    themeConfigs["/artist"].accent,
    themeConfigs["/studies"].accent,
    themeConfigs["/venture-lab"].accent,
  ];
  
  // Precompute transforms for all letters to avoid violating the Rules of Hooks
  let xTransforms: any[] = [];
  let yTransforms: any[] = [];
  if (animationsEnabled && enableMouseTracking && !isMobile) {
    xTransforms = letters.map((_, i) => useTransform(springX, (x) => x * (0.5 + i * 0.15)));
    yTransforms = letters.map((_, i) => useTransform(springY, (y) => y * Math.sin((i / letters.length) * Math.PI)));
  }
      {mode === "theme" && (
        <div className="absolute inset-0 pointer-events-none z-0">
          {/* Opus overlay */}
          <div className="absolute left-0 top-0 w-1/3 h-full bg-[oklch(0.75_0.18_200/0.08)] blur-2xl" />
          {/* Artist overlay */}
          <div className="absolute left-1/3 top-0 w-1/3 h-full bg-[oklch(0.65_0.22_145/0.08)] blur-2xl" />
          {/* Studies overlay */}
          <div className="absolute left-2/3 top-0 w-1/3 h-full bg-[oklch(0.75_0.15_65/0.08)] blur-2xl" />
          {/* Venture Lab overlay */}
          <div className="absolute right-0 top-0 w-1/4 h-full bg-[oklch(0.7_0.18_35/0.08)] blur-2xl" />
        </div>
      )}
      <div className="flex gap-2 md:gap-4 lg:gap-6 flex-nowrap justify-center relative z-10">
        {letters.map((letter, i) => {
          if (!animationsEnabled) {
            return (
              <span
                key={i}
                className="text-fluid-6xl md:text-fluid-7xl lg:text-fluid-8xl font-light tracking-tighter resize-smooth"
                style={{
                  color: "var(--foreground)",
                  display: "inline-block",
                  margin: "0 0.2em",
                  filter: "drop-shadow(0 0 24px oklch(0.75 0.18 200 / 0.5)) drop-shadow(0 0 24px oklch(0.65 0.22 145 / 0.5)) drop-shadow(0 0 24px oklch(0.72 0.16 65 / 0.5)) drop-shadow(0 0 24px oklch(0.7 0.2 35 / 0.5)"
                }}
              >
                {letter}
              </span>
            )
          }
          // For pointer-following, use useTransform for each letter
          const x = enableMouseTracking && !isMobile
            ? useTransform(springX, (x) => x * (0.5 + i * 0.15))
            : 0;
          const y = enableMouseTracking && !isMobile
            ? useTransform(springY, (y) => y * Math.sin((i / letters.length) * Math.PI))
            : 0;
          return (
            <motion.span
              key={i}
              className="text-fluid-6xl md:text-fluid-7xl lg:text-fluid-8xl font-light tracking-tighter resize-smooth"
              style={{
                color: "var(--foreground)",
                display: "inline-block",
                margin: "0 0.2em",
                filter: "drop-shadow(0 0 24px oklch(0.75 0.18 200 / 0.5)) drop-shadow(0 0 24px oklch(0.65 0.22 145 / 0.5)) drop-shadow(0 0 24px oklch(0.72 0.16 65 / 0.5)) drop-shadow(0 0 24px oklch(0.7 0.2 35 / 0.5)"
              }}
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 * durationMultiplier, delay: i * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
              // Use motion values for x/y
              style={{
                color: "var(--foreground)",
                display: "inline-block",
                margin: "0 0.2em",
                filter: "drop-shadow(0 0 24px oklch(0.75 0.18 200 / 0.5)) drop-shadow(0 0 24px oklch(0.65 0.22 145 / 0.5)) drop-shadow(0 0 24px oklch(0.72 0.16 65 / 0.5)) drop-shadow(0 0 24px oklch(0.7 0.2 35 / 0.5)",
                x,
                y,
              }}
            >
              {letter}
            </motion.span>
          )
        })}
      </div>
      <div className="mt-8 text-center text-muted-foreground text-lg md:text-xl lg:text-2xl z-10 relative">
        {hubContent.heroSubtitle}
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
  const { enable3D, durationMultiplier, overlayOpacity } = useResponsiveAnimation()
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

  // Card sizing: 80vw/80vh for all screens, centered
  return (
    <motion.div
      ref={cardRef}
      className="group relative resize-smooth w-[420px] h-[320px] md:w-[520px] md:h-[380px] rounded-3xl bg-card border border-border/50 overflow-hidden cursor-pointer flex items-center justify-center mx-auto my-auto"
      initial={{ opacity: 0, y: 80, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8 * durationMultiplier, delay: 0.6 + index * 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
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
          {/* Theme-specific overlay effects */}
          {renderOverlayLoop(isHovered || autoAnimate, overlayOpacity, themeConfig)}

          {/* Glow effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={
              isMobile && autoAnimate
                ? { opacity: [0.7, 1, 0.7] }
                : { opacity: isHovered || autoAnimate ? 1 : 0 }
            }
            transition={
              isMobile && autoAnimate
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
                  isMobile && autoAnimate
                    ? { scale: [1, 1.08, 1], rotate: [0, 15, 0] }
                    : {
                        backgroundColor: isHovered || autoAnimate ? themeConfig.glow : "oklch(0.98 0 0 / 0.1)",
                        borderColor: isHovered || autoAnimate ? themeConfig.accent : "transparent",
                        borderRadius: isHovered || autoAnimate ? themeConfig.borderRadius : "50%",
                      }
                }
                whileHover={{ scale: 1.1, rotate: 90 }}
                transition={
                  isMobile && autoAnimate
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
                  isMobile && autoAnimate
                    ? { scale: [1, 1.08, 1], textShadow: `0 0 32px ${themeConfig.accent}, 0 0 64px #fff` }
                    : {}
                }
                transition={
                  isMobile && autoAnimate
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
                  isMobile && autoAnimate
                    ? { x: [0, 5, 0] }
                    : { x: isHovered || autoAnimate ? 5 : 0 }
                }
                transition={
                  isMobile && autoAnimate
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
              isMobile && autoAnimate
                ? { scaleX: [1, 1.1, 1], backgroundColor: themeConfig.accent }
                : {
                    scaleX: isHovered || autoAnimate ? 1 : 0,
                    backgroundColor: themeConfig.accent,
                  }
            }
            transition={
              isMobile && autoAnimate
                ? { duration: 2, repeat: Infinity, repeatType: "loop" }
                : { duration: 0.5 * durationMultiplier, ease: [0.23, 1, 0.32, 1] }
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
    window.addEventListener('scroll', handleScroll)
    handleScroll(); // Initial
    return () => window.removeEventListener('scroll', handleScroll)
  }, [scrollY, isMobile])

  const y1 = useTransform(scrollY, [0, 1000], [0, -150])
  const y2 = useTransform(scrollY, [0, 1000], [0, -80])
  const opacity = useTransform(scrollY, [0, 400], [1, 0])

  return (
    <div ref={ref} className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ y: y1 }}
      >
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-foreground/5 blur-3xl" />
        <div className="absolute bottom-40 right-20 w-96 h-96 rounded-full bg-foreground/3 blur-3xl" />
      </motion.div>

      <motion.div style={{ opacity }} className="text-center mb-16">
        <motion.p
          className="text-muted-foreground text-sm md:text-base tracking-widest uppercase mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {hubContent.heroTagline}
        </motion.p>
        <KineticTypography />
        <motion.p
          className="text-muted-foreground text-sm md:text-base lg:text-lg mt-6 max-w-xl mx-auto px-fluid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {hubContent.heroSubtitle}
        </motion.p>
      </motion.div>

      <motion.div
        className="flex flex-col md:flex-row gap-8 md:gap-12 flex-wrap justify-center w-screen min-h-screen items-stretch justify-center"
        style={{ y: y2 }}
      >
        {hubContent.cards.map((card, index) => (
          <FloatingCard
            key={card.id}
            title={card.title}
            subtitle={card.subtitle}
            href={card.href}
            index={index}
          />
        ))}
      </motion.div>

      <motion.div
        className="absolute bottom-12 left-1/2 -translate-x-1/2"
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
      <main className="min-h-screen bg-background">
        <ParallaxSection />
        <section className="py-16 md:py-24 lg:py-32 px-fluid">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h2
              className="text-3xl md:text-5xl lg:text-6xl font-light text-foreground mb-6 md:mb-8 resize-smooth"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {hubContent.hubSectionTitle}
            </motion.h2>
            <motion.p
              className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {hubContent.hubSectionBody}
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
                <span>{hubContent.parcoursCtaLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}
