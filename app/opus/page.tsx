"use client"

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { useRef, useState } from "react"
import { ArrowRight, Code2, Palette, Layers, Sparkles, ExternalLink } from "lucide-react"
import { PageTransition } from "@/components/page-transition"

const services = [
  { icon: Code2, title: "Development", description: "Custom web applications built with cutting-edge technology" },
  { icon: Palette, title: "Design", description: "Visual identities that capture your brand essence" },
  { icon: Layers, title: "Strategy", description: "Data-driven approaches to digital growth" },
  { icon: Sparkles, title: "Innovation", description: "Emerging tech integration and R&D" },
]

const projects = [
  { title: "Lumina", category: "E-Commerce", year: "2025", color: "from-blue-500/20 to-cyan-500/20" },
  { title: "Vertex", category: "SaaS Platform", year: "2025", color: "from-emerald-500/20 to-teal-500/20" },
  { title: "Nebula", category: "Web3 App", year: "2024", color: "from-violet-500/20 to-purple-500/20" },
  { title: "Aurora", category: "Brand Identity", year: "2024", color: "from-orange-500/20 to-amber-500/20" },
  { title: "Zenith", category: "Mobile App", year: "2024", color: "from-rose-500/20 to-pink-500/20" },
]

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

  const springConfig = { damping: 20, stiffness: 300 }
  const springRotateX = useSpring(rotateX, springConfig)
  const springRotateY = useSpring(rotateY, springConfig)
  const springScale = useSpring(scale, springConfig)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!tileRef.current) return
    const rect = tileRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    rotateY.set((e.clientX - centerX) / 25)
    rotateX.set(-(e.clientY - centerY) / 25)
  }

  const handleMouseEnter = () => scale.set(1.02)
  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    scale.set(1)
  }

  return (
    <motion.div
      ref={tileRef}
      className={`relative rounded-2xl bg-card border border-border/50 overflow-hidden ${className}`}
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        scale: springScale,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  )
}

function ServiceItem({ service, index }: { service: typeof services[0]; index: number }) {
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

function HorizontalScrollGallery() {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div className="relative overflow-hidden py-8">
      <div
        ref={containerRef}
        className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 px-4 -mx-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {projects.map((project, i) => (
          <motion.div
            key={project.title}
            className="group relative shrink-0 w-80 h-96 rounded-2xl overflow-hidden cursor-pointer"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
            whileHover={{ scale: 1.03 }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${project.color}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
            
            <div className="relative h-full flex flex-col justify-end p-6">
              <span className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                {project.category}
              </span>
              <h4 className="text-2xl font-medium text-foreground mb-1">{project.title}</h4>
              <span className="text-sm text-muted-foreground">{project.year}</span>
              
              <motion.div
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-foreground/10 flex items-center justify-center opacity-0 group-hover:opacity-100"
                initial={{ scale: 0 }}
                whileHover={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <ExternalLink className="w-4 h-4 text-foreground" />
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
      
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent pointer-events-none" />
    </div>
  )
}

function LiquidButton({ children }: { children: React.ReactNode }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.button
      className="relative px-8 py-4 rounded-full bg-foreground text-background font-medium overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-foreground via-muted-foreground to-foreground"
        animate={{
          x: isHovered ? ["0%", "100%"] : "0%",
        }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      />
      <span className="relative z-10">{children}</span>
    </motion.button>
  )
}

function ContactForm() {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })

  return (
    <motion.form
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <label className="block text-sm text-muted-foreground mb-2">Name</label>
          <input
            type="text"
            value={formState.name}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-foreground/5 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors"
            placeholder="John Doe"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <label className="block text-sm text-muted-foreground mb-2">Email</label>
          <input
            type="email"
            value={formState.email}
            onChange={(e) => setFormState({ ...formState, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-foreground/5 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors"
            placeholder="john@example.com"
          />
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <label className="block text-sm text-muted-foreground mb-2">Message</label>
        <textarea
          value={formState.message}
          onChange={(e) => setFormState({ ...formState, message: e.target.value })}
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-foreground/5 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors resize-none"
          placeholder="Tell us about your project..."
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <LiquidButton>Send Message</LiquidButton>
      </motion.div>
    </motion.form>
  )
}

export default function OpusPage() {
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
              <span className="text-sm text-muted-foreground uppercase tracking-widest">Web Design Agency</span>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-light text-foreground mt-4 mb-6 text-balance">
                We craft digital
                <br />
                <span className="italic">experiences</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-xl">
                Transforming ideas into immersive digital realities through design, 
                technology, and strategic thinking.
              </p>
            </motion.div>
          </section>

          {/* Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {/* Large tile - Stats */}
            <BentoTile className="lg:col-span-2 p-8" delay={0.1}>
              <div className="h-full flex flex-col justify-between">
                <div>
                  <span className="text-sm text-muted-foreground uppercase tracking-wider">Since 2020</span>
                  <h3 className="text-3xl md:text-4xl font-light text-foreground mt-2">
                    Building the future of digital
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-8 mt-8">
                  <div>
                    <span className="text-4xl md:text-5xl font-light text-foreground">127</span>
                    <p className="text-sm text-muted-foreground mt-1">Projects</p>
                  </div>
                  <div>
                    <span className="text-4xl md:text-5xl font-light text-foreground">98%</span>
                    <p className="text-sm text-muted-foreground mt-1">Satisfaction</p>
                  </div>
                  <div>
                    <span className="text-4xl md:text-5xl font-light text-foreground">24</span>
                    <p className="text-sm text-muted-foreground mt-1">Countries</p>
                  </div>
                </div>
              </div>
            </BentoTile>

            {/* Small tile - CTA */}
            <BentoTile className="p-8 flex flex-col justify-between min-h-[280px]" delay={0.2}>
              <div className="w-12 h-12 rounded-full bg-foreground/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-foreground" />
              </div>
              <div>
                <h4 className="text-xl font-medium text-foreground mb-2">Start a project</h4>
                <p className="text-sm text-muted-foreground">
                  Let&apos;s create something extraordinary together
                </p>
              </div>
            </BentoTile>

            {/* Services tile */}
            <BentoTile className="lg:col-span-2 p-8" delay={0.3}>
              <h3 className="text-2xl font-medium text-foreground mb-6">Services</h3>
              <div className="space-y-2">
                {services.map((service, i) => (
                  <ServiceItem key={service.title} service={service} index={i} />
                ))}
              </div>
            </BentoTile>

            {/* Philosophy tile */}
            <BentoTile className="p-8 min-h-[320px] flex flex-col justify-between" delay={0.4}>
              <span className="text-sm text-muted-foreground uppercase tracking-wider">Philosophy</span>
              <p className="text-2xl font-light text-foreground leading-relaxed">
                &ldquo;Design is not just what it looks like. Design is how it works.&rdquo;
              </p>
              <span className="text-sm text-muted-foreground">— Our guiding principle</span>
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
                <span className="text-sm text-muted-foreground uppercase tracking-wider">Portfolio</span>
                <h2 className="text-4xl md:text-5xl font-light text-foreground mt-2">Selected Works</h2>
              </div>
              <motion.button
                className="hidden md:flex items-center gap-2 text-foreground hover:opacity-70 transition-opacity"
                whileHover={{ x: 5 }}
              >
                View All <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
            <HorizontalScrollGallery />
          </section>

          {/* Contact Section */}
          <section className="max-w-3xl">
            <motion.div
              className="mb-12"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <span className="text-sm text-muted-foreground uppercase tracking-wider">Get in touch</span>
              <h2 className="text-4xl md:text-5xl font-light text-foreground mt-2 mb-4">
                Let&apos;s build something amazing
              </h2>
              <p className="text-muted-foreground">
                Have a project in mind? We&apos;d love to hear about it.
              </p>
            </motion.div>
            <ContactForm />
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
