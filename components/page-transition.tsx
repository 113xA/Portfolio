"use client"

import { motion, AnimatePresence } from "framer-motion"
import { usePathname } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { useTheme } from "@/contexts/theme-context"

const pageVariants = {
  initial: {
    opacity: 0,
    y: 10,
    scale: 0.995,
  },
  enter: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 1.005,
    transition: {
      duration: 0.2,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
}

const routeThemeMap: Record<string, "hub" | "opus" | "artist" | "studies" | "venturelab"> = {
  "/": "hub",
  "/opus": "opus",
  "/artist": "artist",
  "/studies": "studies",
  "/venture-lab": "venturelab",
  "/parcours": "studies",
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { setRouteTheme } = useTheme()

  useEffect(() => {
    const theme = routeThemeMap[pathname] || "hub"
    setRouteTheme(theme)
  }, [pathname, setRouteTheme])

  return (
    <AnimatePresence mode="sync">
      <motion.div
        key={pathname}
        initial="initial"
        animate="enter"
        exit="exit"
        variants={pageVariants}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

// Stagger container for child animations
export function StaggerContainer({ 
  children, 
  className = "",
  delay = 0 
}: { 
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial="initial"
      animate="enter"
      exit="exit"
      variants={{
        initial: { opacity: 0 },
        enter: {
          opacity: 1,
          transition: {
            delayChildren: delay,
            staggerChildren: 0.08,
          },
        },
        exit: { opacity: 0 },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Stagger item for individual animations
export function StaggerItem({ 
  children, 
  className = "" 
}: { 
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div
      variants={{
        initial: { opacity: 0, y: 30 },
        enter: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1],
          },
        },
        exit: { opacity: 0, y: -20 },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Reveal animation for text
export function TextReveal({ 
  children, 
  className = "",
  delay = 0 
}: { 
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Scale reveal for cards
export function ScaleReveal({ 
  children, 
  className = "",
  delay = 0 
}: { 
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
