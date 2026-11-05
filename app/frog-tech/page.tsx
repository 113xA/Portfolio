"use client"

import dynamic from "next/dynamic"
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion"
import { useRef, useState } from "react"
import { ArrowRight, Code2, Network, LifeBuoy, GraduationCap, Sparkles, Check, Send, Loader2, ExternalLink } from "lucide-react"
import { PageTransition } from "@/components/page-transition"
import { useLanguage } from "@/contexts/language-context"
import { useCmsPage } from "@/hooks/useCmsPage"
import { useResponsiveAnimation } from "@/hooks/useResponsiveAnimation"
import { useIsMobile } from "@/hooks/use-mobile"

type ServiceType = { icon: React.ElementType; title: string; description: string }

const FrogTechGallery = dynamic(() => import("@/components/frogtech-gallery"), {
  ssr: false,
  loading: () => (
    <div className="relative overflow-hidden py-8">
      <div className="flex gap-6 overflow-x-hidden pb-4 px-4 -mx-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="shrink-0 w-80 h-96 rounded-2xl bg-muted/10 border border-border/40 animate-pulse"
          />
        ))}
      </div>
    </div>
  ),
})

function BentoTile({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const tileRef = useRef<HTMLDivElement>(null)
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const scale = useMotionValue(1)
  const { enable3D, durationMultiplier } = useResponsiveAnimation()
  const isMobile = useIsMobile()

  const springConfig = { damping: 20, stiffness: 300 }
  const springRotateX = useSpring(rotateX, springConfig)
  const springRotateY = useSpring(rotateY, springConfig)
  const springScale = useSpring(scale, springConfig)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!tileRef.current || !enable3D) return
    const rect = tileRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    rotateY.set((e.clientX - centerX) / 25)
    rotateX.set(-(e.clientY - centerY) / 25)
  }

  const handleMouseEnter = () => scale.set(isMobile ? 1 : 1.02)
  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    scale.set(1)
  }

  return (
    <motion.div
      ref={tileRef}
      className={`relative rounded-2xl bg-card border border-border/50 overflow-hidden resize-smooth ${className}`}
      style={{
        rotateX: enable3D ? springRotateX : 0,
        rotateY: enable3D ? springRotateY : 0,
        scale: springScale,
        transformStyle: enable3D ? "preserve-3d" : "flat",
        perspective: enable3D ? 1000 : 0,
      }}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 * durationMultiplier, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  )
}

function ServiceItem({ service, index }: { service: ServiceType; index: number }) {
  const [isHovered, setIsHovered] = useState(false)
  const Icon = service.icon

  return (
    <motion.div
      className="group relative flex items-center gap-6 p-6 rounded-xl cursor-pointer transition-colors hover:bg-foreground/5"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className="w-14 h-14 rounded-xl bg-foreground/10 flex items-center justify-center shrink-0"
        animate={{ rotate: isHovered ? 90 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <Icon className="w-6 h-6 text-foreground" />
      </motion.div>
      <div className="flex-1">
        <h4 className="text-xl font-medium text-foreground mb-1">{service.title}</h4>
        <p className="text-muted-foreground text-sm">{service.description}</p>
      </div>
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -10 }}
        transition={{ duration: 0.2 }}
      >
        <ArrowRight className="w-5 h-5 text-foreground" />
      </motion.div>
    </motion.div>
  )
}

function LiquidButton({
  children,
  type = "button",
  disabled = false,
  onClick,
}: {
  children: React.ReactNode
  type?: "button" | "submit"
  disabled?: boolean
  onClick?: () => void
}) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="relative px-8 py-4 rounded-full bg-foreground text-background font-medium overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-foreground via-muted-foreground to-foreground"
        animate={{
          x: isHovered && !disabled ? ["0%", "100%"] : "0%",
        }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  )
}

function ContactForm() {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")
  const { t } = useLanguage()
  const cms = useCmsPage("frogtech")
  const tx = (key: string) => cms(key, t(key))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      return
    }

    setStatus("sending")

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formState.name.trim(),
          email: formState.email.trim(),
          message: formState.message.trim(),
        }),
      })
      if (!res.ok) {
        setStatus("error")
        setTimeout(() => setStatus("idle"), 3000)
        return
      }
      setStatus("success")
      setFormState({ name: "", email: "", message: "" })
      setTimeout(() => setStatus("idle"), 3000)
    } catch {
      setStatus("error")
      setTimeout(() => setStatus("idle"), 3000)
    }
  }

  const isValid = formState.name.trim() && formState.email.trim() && formState.message.trim()

  return (
    <motion.form
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <label className="block text-sm text-muted-foreground mb-2">{tx("frogtech.formName")}</label>
          <input
            type="text"
            value={formState.name}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
            disabled={status === "sending"}
            className="w-full px-4 py-3 rounded-xl bg-foreground/5 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors disabled:opacity-50"
            placeholder="John Doe"
            required
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <label className="block text-sm text-muted-foreground mb-2">{tx("frogtech.formEmail")}</label>
          <input
            type="email"
            value={formState.email}
            onChange={(e) => setFormState({ ...formState, email: e.target.value })}
            disabled={status === "sending"}
            className="w-full px-4 py-3 rounded-xl bg-foreground/5 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors disabled:opacity-50"
            placeholder="john@example.com"
            required
          />
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <label className="block text-sm text-muted-foreground mb-2">{tx("frogtech.formMessage")}</label>
        <textarea
          value={formState.message}
          onChange={(e) => setFormState({ ...formState, message: e.target.value })}
          disabled={status === "sending"}
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-foreground/5 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors resize-none disabled:opacity-50"
          placeholder={tx("frogtech.formPlaceholder")}
          required
        />
      </motion.div>
      <motion.div
        className="flex items-center gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <LiquidButton type="submit" disabled={!isValid || status === "sending"}>
          {status === "sending" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {tx("frogtech.sending")}
            </>
          ) : status === "success" ? (
            <>
              <Check className="w-4 h-4" />
              {tx("frogtech.messageSent")}
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {tx("frogtech.sendMessage")}
            </>
          )}
        </LiquidButton>

        <AnimatePresence>
          {status === "success" && (
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-green-500"
            >
              {tx("frogtech.successMessage")}
            </motion.p>
          )}
          {status === "error" && (
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-red-500"
            >
              {tx("frogtech.errorMessage")}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.form>
  )
}

export default function FrogTechPage() {
  const { t } = useLanguage()
  const cms = useCmsPage("frogtech")
  const tx = (key: string) => cms(key, t(key))
  const services: ServiceType[] = [
    { icon: Code2, title: tx("frogtech.development"), description: tx("frogtech.developmentDesc") },
    { icon: Network, title: tx("frogtech.design"), description: tx("frogtech.designDesc") },
    { icon: LifeBuoy, title: tx("frogtech.strategy"), description: tx("frogtech.strategyDesc") },
    { icon: GraduationCap, title: tx("frogtech.innovation"), description: tx("frogtech.innovationDesc") },
  ]
  return (
    <PageTransition>
      <main className="min-h-screen bg-background pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          {/* Hero Section */}
          <section className="mb-20">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="text-sm text-muted-foreground uppercase tracking-widest">{tx("frogtech.tagline")}</span>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-light text-foreground mt-4 mb-6 text-balance">
                {tx("frogtech.hero")}
                <br />
                <span className="italic">{tx("frogtech.heroItalic")}</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-xl">
                {tx("frogtech.description")}
              </p>
            </motion.div>
          </section>

          {/* Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {/* Large tile - Stats */}
            <BentoTile className="lg:col-span-2 p-8" delay={0.1}>
              <div className="h-full flex flex-col justify-between">
                <div>
                  <span className="text-sm text-muted-foreground uppercase tracking-wider">{tx("frogtech.since")}</span>
                  <h3 className="text-3xl md:text-4xl font-light text-foreground mt-2">
                    {tx("frogtech.building")}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-8 mt-8">
                  <div>
                    <span className="text-3xl md:text-4xl font-light text-foreground">Liège</span>
                    <p className="text-sm text-muted-foreground mt-1">{tx("frogtech.projects")}</p>
                  </div>
                  <div>
                    <span className="text-3xl md:text-4xl font-light text-foreground">ASBL</span>
                    <p className="text-sm text-muted-foreground mt-1">{tx("frogtech.satisfaction")}</p>
                  </div>
                  <div>
                    <span className="text-3xl md:text-4xl font-light text-foreground">ULiège</span>
                    <p className="text-sm text-muted-foreground mt-1">{tx("frogtech.countries")}</p>
                  </div>
                </div>
              </div>
            </BentoTile>

            {/* Small tile - CTA */}
            <a href="https://frog-tech.be/" target="_blank" rel="noopener noreferrer" className="block h-full">
            <BentoTile className="p-8 flex flex-col justify-between min-h-[280px] h-full" delay={0.2}>
              <div className="w-12 h-12 rounded-full bg-foreground/10 flex items-center justify-center">
                <ExternalLink className="w-5 h-5 text-foreground" />
              </div>
              <div>
                <h4 className="text-xl font-medium text-foreground mb-2">{tx("frogtech.startProject")}</h4>
                <p className="text-sm text-muted-foreground">
                  {tx("frogtech.startProjectDesc")}
                </p>
              </div>
            </BentoTile>
            </a>

            {/* Services tile */}
            <BentoTile className="lg:col-span-2 p-8" delay={0.3}>
              <h3 className="text-2xl font-medium text-foreground mb-6">{tx("frogtech.services")}</h3>
              <div className="space-y-2">
                {services.map((service, i) => (
                  <ServiceItem key={service.title} service={service} index={i} />
                ))}
              </div>
            </BentoTile>

            {/* Philosophy tile */}
            <BentoTile className="p-8 min-h-[320px] flex flex-col justify-between" delay={0.4}>
              <span className="text-sm text-muted-foreground uppercase tracking-wider">{tx("frogtech.philosophy")}</span>
              <p className="text-2xl font-light text-foreground leading-relaxed">
                &ldquo;{tx("frogtech.quote")}&rdquo;
              </p>
              <span className="text-sm text-muted-foreground">— {tx("frogtech.quoteAuthor")}</span>
            </BentoTile>
          </section>

          {/* Selected Works */}
          <section className="mb-20">
            <motion.div
              className="flex items-end justify-between mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div>
                <span className="text-sm text-muted-foreground uppercase tracking-wider">{tx("frogtech.portfolio")}</span>
                <h2 className="text-4xl md:text-5xl font-light text-foreground mt-2">{tx("frogtech.selectedWorks")}</h2>
              </div>
              <motion.a
                href="https://frog-tech.be/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:flex items-center gap-2 text-foreground hover:opacity-70 transition-opacity"
                whileHover={{ x: 5 }}
              >
                {tx("frogtech.viewAll")} <ArrowRight className="w-4 h-4" />
              </motion.a>
            </motion.div>
            <FrogTechGallery />
          </section>

          {/* Contact Section */}
          <section className="max-w-3xl">
            <motion.div
              className="mb-12"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <span className="text-sm text-muted-foreground uppercase tracking-wider">{tx("frogtech.contact")}</span>
              <h2 className="text-4xl md:text-5xl font-light text-foreground mt-2 mb-4">
                {tx("frogtech.contactTitle")}
              </h2>
              <p className="text-muted-foreground">
                {tx("frogtech.contactDesc")}
              </p>
            </motion.div>
            <ContactForm />
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
