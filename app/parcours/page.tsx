"use client"

import { motion } from "framer-motion"
import { PageTransition } from "@/components/page-transition"
import { parcoursContent } from "@/content/parcours"

const timeline = [
  {
    id: "uliege-start",
    label: "Uliège · Engineering Studies",
    period: "2024 – Present",
    description:
      "Engineering student at ULiège, building a strong foundation in mathematics, physics, and computer science while exploring complex systems and real-world applications.",
  },
  {
    id: "venture-lab",
    label: "Venture Lab · Entrepreneurial Track",
    period: "2024 – Present",
    description:
      "Parcours at Venture Lab, developing OPUS from idea to product: validating concepts, meeting mentors, and shaping a sustainable tech-driven studio.",
  },
  {
    id: "opus-cofounder",
    label: "OPUS · Co‑founder",
    period: "2024 – Present",
    description:
      "Co‑founder at OPUS, a web design agency using AI to craft complex, high-end web applications focused on experience, performance, and product thinking.",
  },
]

export default function ParcoursPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-background pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          <section className="mb-16">
            <motion.p
              className="text-muted-foreground text-xs md:text-sm tracking-[0.3em] uppercase mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {parcoursContent.introTag}
            </motion.p>
            <motion.h1
              className="text-4xl md:text-6xl font-light text-foreground mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {parcoursContent.introTitle}
            </motion.h1>
            <motion.p
              className="text-muted-foreground text-lg max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {parcoursContent.introBody}
            </motion.p>
          </section>

          <section className="space-y-8">
            {timeline.map((item, index) => (
              <motion.div
                key={item.id}
                className="relative border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
              >
                <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-3 mb-3">
                  <h2 className="text-xl md:text-2xl font-medium text-foreground">{item.label}</h2>
                  <span className="text-xs md:text-sm font-mono uppercase tracking-[0.25em] text-muted-foreground">
                    {item.period}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </section>
        </div>
      </main>
    </PageTransition>
  )
}

