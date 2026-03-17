"use client"

import { motion } from "framer-motion"
import { PageTransition } from "@/components/page-transition"

const milestones = [
  {
    id: "discovery",
    title: "Discovering Venture Lab",
    body: "Joining the Venture Lab parcours to turn OPUS from an idea into a concrete project, surrounded by mentors and other founders.",
  },
  {
    id: "validation",
    title: "Validating OPUS",
    body: "Testing value propositions with real clients, refining the positioning of OPUS as an AI‑driven web design studio for complex applications.",
  },
  {
    id: "execution",
    title: "From concept to execution",
    body: "Translating workshops, feedback, and coaching into real deliverables: design systems, web apps, and product experiments built with OPUS.",
  },
]

export default function VentureLabPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-background pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          <section className="mb-12">
            <motion.p
              className="text-muted-foreground text-xs md:text-sm tracking-[0.3em] uppercase mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Venture Lab
            </motion.p>
            <motion.h1
              className="text-4xl md:text-6xl font-light text-foreground mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Building OPUS with Venture Lab
            </motion.h1>
            <motion.p
              className="text-muted-foreground text-lg max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              A structured entrepreneurial parcours helping me shape OPUS into a serious studio — from first ideas to
              real collaborations and long‑term vision.
            </motion.p>
          </section>

          <section className="space-y-6">
            {milestones.map((m, index) => (
              <motion.div
                key={m.id}
                className="border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
              >
                <h2 className="text-xl md:text-2xl font-medium text-foreground mb-2">
                  {m.title}
                </h2>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  {m.body}
                </p>
              </motion.div>
            ))}
          </section>
        </div>
      </main>
    </PageTransition>
  )
}

