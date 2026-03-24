"use client"

import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion"
import { PageTransition } from "@/components/page-transition"
import { Rocket, Target, Users, Lightbulb, TrendingUp, Zap, ArrowRight, CheckCircle2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useLanguage } from "@/contexts/language-context"
import { useCmsPage } from "@/hooks/useCmsPage"

type MilestoneType = { id: string; phase: string; title: string; body: string; icon: React.ElementType; status: string }
type LearningType = { title: string; description: string }

function TimelineMilestone({ milestone, index, isLast }: { milestone: MilestoneType; index: number; isLast: boolean }) {
  const [isHovered, setIsHovered] = useState(false)
  const Icon = milestone.icon
  const { t } = useLanguage()
  const cms = useCmsPage("venture-lab")
  const tx = (key: string) => cms(key, t(key))

  const statusColors = {
    completed: "bg-primary text-primary-foreground",
    "in-progress": "bg-primary/50 text-foreground venture-pulse",
    upcoming: "bg-muted text-muted-foreground",
  }

  return (
    <motion.div
      className="relative pl-12 md:pl-16"
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-[1.3rem] md:left-[1.8rem] top-14 w-0.5 h-[calc(100%+1.5rem)] bg-gradient-to-b from-primary/50 to-primary/10" />
      )}

      {/* Timeline dot */}
      <motion.div
        className={`absolute left-3 md:left-5 top-3 w-5 h-5 rounded-full border-2 border-background ${statusColors[milestone.status as keyof typeof statusColors]}`}
        animate={{ scale: isHovered ? 1.2 : 1 }}
        transition={{ duration: 0.2 }}
      >
        {milestone.status === "completed" && (
          <CheckCircle2 className="w-full h-full p-0.5" />
        )}
      </motion.div>

      {/* Card */}
      <motion.div
        className={`border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm transition-all duration-300 ${
          isHovered ? "rocket-glow border-primary/40" : ""
        } ${milestone.status === "in-progress" ? "launch-gradient" : ""}`}
        whileHover={{ y: -4 }}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-xs font-medium text-primary tracking-wider uppercase">{milestone.phase}</span>
            <h2 className="text-xl md:text-2xl font-medium text-foreground mt-1">{milestone.title}</h2>
          </div>
          <motion.div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              milestone.status === "in-progress" ? "bg-primary/20" : "bg-primary/10"
            }`}
            animate={{ rotate: isHovered ? 15 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <Icon className={`w-6 h-6 ${milestone.status === "in-progress" ? "text-primary" : "text-primary/70"}`} />
          </motion.div>
        </div>
        <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{milestone.body}</p>

        {milestone.status === "in-progress" && (
          <motion.div
            className="mt-4 flex items-center gap-2 text-sm text-primary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Zap className="w-4 h-4" />
            {tx("venturelab.currentlyInProgress")}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}

function LearningCard({ learning, index }: { learning: LearningType; index: number }) {
  return (
    <motion.div
      className="group relative border border-border/60 rounded-xl p-5 bg-card/40 backdrop-blur-sm cursor-pointer overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -2 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent"
        initial={{ x: "-100%" }}
        whileHover={{ x: "0%" }}
        transition={{ duration: 0.3 }}
      />
      <div className="relative z-10">
        <h3 className="font-medium text-foreground mb-1 group-hover:text-primary transition-colors">
          {learning.title}
        </h3>
        <p className="text-sm text-muted-foreground">{learning.description}</p>
      </div>
      <motion.div
        className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/0 group-hover:text-primary transition-colors"
        initial={{ x: -10, opacity: 0 }}
        whileHover={{ x: 0, opacity: 1 }}
      >
        <ArrowRight className="w-5 h-5" />
      </motion.div>
    </motion.div>
  )
}

function ParticleField() {
  // Generate random particles only client-side
  const particles = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
    }))
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-primary/20"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [-20, 20, -20],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

export default function VentureLabPage() {
  const { t } = useLanguage()
  const cms = useCmsPage("venture-lab")
  const tx = (key: string) => cms(key, t(key))

  const milestones: MilestoneType[] = [
    {
      id: "discovery",
      phase: tx("venturelab.phase1"),
      title: tx("venturelab.phase1Title"),
      body: tx("venturelab.phase1Desc"),
      icon: Lightbulb,
      status: "completed",
    },
    {
      id: "validation",
      phase: tx("venturelab.phase2"),
      title: tx("venturelab.phase2Title"),
      body: tx("venturelab.phase2Desc"),
      icon: Target,
      status: "completed",
    },
    {
      id: "execution",
      phase: tx("venturelab.phase3"),
      title: tx("venturelab.phase3Title"),
      body: tx("venturelab.phase3Desc"),
      icon: Rocket,
      status: "in-progress",
    },
    {
      id: "growth",
      phase: tx("venturelab.phase4"),
      title: tx("venturelab.phase4Title"),
      body: tx("venturelab.phase4Desc"),
      icon: TrendingUp,
      status: "upcoming",
    },
  ]

  const learnings: LearningType[] = [
    { title: tx("venturelab.learning1"), description: tx("venturelab.learning1Desc") },
    { title: tx("venturelab.learning2"), description: tx("venturelab.learning2Desc") },
    { title: tx("venturelab.learning3"), description: tx("venturelab.learning3Desc") },
    { title: tx("venturelab.learning4"), description: tx("venturelab.learning4Desc") },
  ]

  return (
    <PageTransition>
      <main className="min-h-screen bg-background pt-24 pb-20 relative overflow-hidden">
        <ParticleField />

        <div className="max-w-5xl mx-auto px-4 md:px-8 relative">
          {/* Hero Section */}
          <section className="mb-16">
            <motion.div
              className="flex items-center gap-3 mb-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Rocket className="w-5 h-5 text-primary" />
              </motion.div>
              <p className="text-muted-foreground text-xs md:text-sm tracking-[0.3em] uppercase">{tx("venturelab.tagline")}</p>
            </motion.div>

            <motion.h1
              className="text-4xl md:text-6xl lg:text-7xl font-light text-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {tx("venturelab.hero")}{" "}
              <span className="italic text-primary">{tx("venturelab.heroItalic")}</span>{" "}
              {tx("venturelab.heroSuffix")}
            </motion.h1>

            <motion.p
              className="text-muted-foreground text-lg md:text-xl max-w-2xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {tx("venturelab.description")}
            </motion.p>

            {/* Progress indicator */}
            <motion.div
              className="mt-8 flex items-center gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">{milestones.filter(m => m.status === "completed").length} {tx("venturelab.completed")}</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary/50 venture-pulse" />
                <span className="text-sm text-muted-foreground">{milestones.filter(m => m.status === "in-progress").length} {tx("venturelab.inProgress")}</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-muted" />
                <span className="text-sm text-muted-foreground">{milestones.filter(m => m.status === "upcoming").length} {tx("venturelab.upcoming")}</span>
              </div>
            </motion.div>
          </section>

          {/* Timeline */}
          <section className="mb-16">
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Target className="w-6 h-6 text-primary" />
              {tx("venturelab.milestones")}
            </motion.h2>
            <div className="space-y-8">
              {milestones.map((milestone, i) => (
                <TimelineMilestone
                  key={milestone.id}
                  milestone={milestone}
                  index={i}
                  isLast={i === milestones.length - 1}
                />
              ))}
            </div>
          </section>

          {/* Learnings Grid */}
          <section>
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Users className="w-6 h-6 text-primary" />
              {tx("venturelab.keyLearnings")}
            </motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {learnings.map((learning, i) => (
                <LearningCard key={i} learning={learning} index={i} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
