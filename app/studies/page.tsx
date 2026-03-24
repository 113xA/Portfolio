"use client"

import { motion, useMotionValue, useTransform } from "framer-motion"
import { PageTransition } from "@/components/page-transition"
import { BookOpen, GraduationCap, Atom, Code2, Lightbulb, Calculator } from "lucide-react"
import { useMemo } from "react"
import { useLanguage } from "@/contexts/language-context"
import { useCmsPage } from "@/hooks/useCmsPage"

type CourseType = { category: string; icon: React.ElementType; items: string[] }
type InsightType = { title: string; content: string; icon: React.ElementType }

function FloatingFormula({ x, y, delay }: { x: string; y: string; delay: number }) {
  const formulas = ["∫", "∑", "∂", "∇", "λ", "Δ", "π", "θ", "∞", "≈"]
  // Generate random formula only client-side
  const formula = useMemo(() => {
    return formulas[Math.floor(Math.random() * formulas.length)]
  }, [])

  return (
    <motion.span
      className="absolute text-foreground/[0.04] font-serif text-6xl md:text-8xl select-none pointer-events-none"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay }}
    >
      {formula}
    </motion.span>
  )
}

function CourseCategory({ category, index }: { category: CourseType; index: number }) {
  const Icon = category.icon

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
    >
      <div className="scholarly-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-medium text-foreground">{category.category}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {category.items.map((item, i) => (
            <motion.span
              key={item}
              className="px-3 py-1.5 text-sm bg-card/60 border border-border/50 rounded-md text-muted-foreground"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.1 + i * 0.05 }}
              whileHover={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {item}
            </motion.span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function InsightCard({ insight, index }: { insight: InsightType; index: number }) {
  const Icon = insight.icon
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useTransform(mouseY, [-100, 100], [3, -3])
  const rotateY = useTransform(mouseX, [-100, 100], [-3, 3])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    mouseX.set(e.clientX - centerX)
    mouseY.set(e.clientY - centerY)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <motion.div
      className="book-chapter border border-border/60 rounded-xl p-6 md:p-8 bg-card/40 backdrop-blur-sm page-hover parchment-texture"
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl md:text-2xl font-medium text-foreground mb-3">{insight.title}</h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{insight.content}</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function StudiesPage() {
  const { t } = useLanguage()
  const cms = useCmsPage("studies")
  const tx = (key: string) => cms(key, t(key))

  const courses: CourseType[] = [
    {
      category: tx("studies.mathematics"),
      icon: Calculator,
      items: tx("studies.mathematicsItems").split(", "),
    },
    {
      category: tx("studies.physics"),
      icon: Atom,
      items: tx("studies.physicsItems").split(", "),
    },
    {
      category: tx("studies.cs"),
      icon: Code2,
      items: tx("studies.csItems").split(", "),
    },
  ]

  const insights: InsightType[] = [
    {
      title: tx("studies.foundationsTitle"),
      content: tx("studies.foundationsDesc"),
      icon: Atom,
    },
    {
      title: tx("studies.theoryTitle"),
      content: tx("studies.theoryDesc"),
      icon: Lightbulb,
    },
    {
      title: tx("studies.researchTitle"),
      content: tx("studies.researchDesc"),
      icon: BookOpen,
    },
  ]

  return (
    <PageTransition>
      <main className="min-h-screen bg-background pt-24 pb-20 relative overflow-hidden">
        {/* Floating mathematical symbols */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <FloatingFormula x="5%" y="15%" delay={0.2} />
          <FloatingFormula x="85%" y="25%" delay={0.4} />
          <FloatingFormula x="15%" y="55%" delay={0.6} />
          <FloatingFormula x="75%" y="70%" delay={0.8} />
          <FloatingFormula x="45%" y="85%" delay={1} />
        </div>

        <div className="max-w-5xl mx-auto px-4 md:px-8 relative">
          {/* Hero Section */}
          <section className="mb-16">
            <motion.div
              className="flex items-center gap-3 mb-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-primary" />
              </div>
              <p className="text-muted-foreground text-xs md:text-sm tracking-[0.3em] uppercase">{tx("studies.tagline")}</p>
            </motion.div>

            <motion.h1
              className="text-4xl md:text-6xl lg:text-7xl font-light text-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {tx("studies.hero")}{" "}
              <span className="italic text-primary">{tx("studies.heroItalic")}</span>
            </motion.h1>

            <motion.p
              className="text-muted-foreground text-lg md:text-xl max-w-2xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {tx("studies.description")}
            </motion.p>
          </section>

          {/* Course Categories */}
          <section className="mb-16">
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <BookOpen className="w-6 h-6 text-primary" />
              {tx("studies.coreDisciplines")}
            </motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {courses.map((course, i) => (
                <CourseCategory key={i} category={course} index={i} />
              ))}
            </div>
          </section>

          {/* Insights */}
          <section className="space-y-6">
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Lightbulb className="w-6 h-6 text-primary" />
              {tx("studies.howItShapes")}
            </motion.h2>
            {insights.map((insight, i) => (
              <InsightCard key={i} insight={insight} index={i} />
            ))}
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
