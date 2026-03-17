"use client"

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { useRef, useEffect } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PageTransition } from "@/components/page-transition"
import { hubContent } from "@/content/hub"

function KineticTypography() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 25, stiffness: 150 }
  const springX = useSpring(mouseX, springConfig)
  const springY = useSpring(mouseY, springConfig)

  useEffect(() => {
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
  }, [mouseX, mouseY])

  const letters = "VERRECHIA".split("")

  return (
    <div ref={containerRef} className="relative flex items-center justify-center">
      <div className="flex gap-1 md:gap-2">
        {letters.map((letter, i) => (
          <motion.span
            key={i}
            className="text-6xl md:text-8xl lg:text-[12rem] font-light tracking-tighter text-foreground"
            style={{
              x: useTransform(springX, (v) => v * (i % 2 === 0 ? 1 : -1) * (1 + i * 0.1)),
              y: useTransform(springY, (v) => v * (i % 2 === 0 ? -1 : 1) * (1 + i * 0.1)),
            }}
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: i * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {letter}
          </motion.span>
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
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)

  const springConfig = { damping: 20, stiffness: 300 }
  const springRotateX = useSpring(rotateX, springConfig)
  const springRotateY = useSpring(rotateY, springConfig)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    rotateY.set((e.clientX - centerX) / 10)
    rotateX.set(-(e.clientY - centerY) / 10)
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.div
      ref={cardRef}
      className="group relative"
      initial={{ opacity: 0, y: 80, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.6 + index * 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1000,
      }}
    >
      <Link href={href}>
        <motion.div
          className="relative w-72 md:w-80 h-96 md:h-[420px] rounded-3xl bg-card border border-border/50 overflow-hidden cursor-pointer"
          style={{
            rotateX: springRotateX,
            rotateY: springRotateY,
            transformStyle: "preserve-3d",
          }}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative z-10 h-full flex flex-col justify-between p-8">
            <div>
              <motion.div
                className="w-12 h-12 rounded-full bg-foreground/10 flex items-center justify-center mb-6"
                whileHover={{ scale: 1.1, rotate: 90 }}
                transition={{ duration: 0.3 }}
              >
                <ArrowUpRight className="w-5 h-5 text-foreground" />
              </motion.div>
              <h3 className="text-3xl md:text-4xl font-light text-foreground mb-2">{title}</h3>
              <p className="text-muted-foreground text-sm">{subtitle}</p>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground text-sm group-hover:text-foreground transition-colors">
              <span>Explore</span>
              <motion.div
                initial={{ x: 0 }}
                whileHover={{ x: 5 }}
              >
                <ArrowUpRight className="w-4 h-4" />
              </motion.div>
            </div>
          </div>

          <motion.div
            className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-foreground/20 via-foreground to-foreground/20"
            initial={{ scaleX: 0 }}
            whileHover={{ scaleX: 1 }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>
      </Link>
    </motion.div>
  )
}

function ParallaxSection() {
  const ref = useRef<HTMLDivElement>(null)
  const scrollY = useMotionValue(0)

  useEffect(() => {
    const handleScroll = () => {
      scrollY.set(window.scrollY)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [scrollY])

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
          className="text-muted-foreground text-lg md:text-xl mt-6 max-w-xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {hubContent.heroSubtitle}
        </motion.p>
      </motion.div>

      <motion.div
        className="flex flex-col md:flex-row gap-8 md:gap-12"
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
  return (
    <PageTransition>
      <main className="min-h-screen bg-background">
        <ParallaxSection />
        
        <section className="py-32 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h2
              className="text-4xl md:text-6xl font-light text-foreground mb-8"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              {hubContent.hubSectionTitle}
            </motion.h2>
            <motion.p
              className="text-muted-foreground text-lg max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {hubContent.hubSectionBody}
            </motion.p>
            <motion.div
              className="mt-10 flex justify-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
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
