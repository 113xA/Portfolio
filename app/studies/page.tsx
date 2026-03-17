"use client"

import { motion } from "framer-motion"
import { PageTransition } from "@/components/page-transition"

export default function StudiesPage() {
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
              Studies
            </motion.p>
            <motion.h1
              className="text-4xl md:text-6xl font-light text-foreground mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Engineering at ULiège
            </motion.h1>
            <motion.p
              className="text-muted-foreground text-lg max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              A rigorous engineering curriculum at ULiège, blending mathematics, physics, and computer science with
              hands‑on projects that feed directly into how I design and build complex web applications.
            </motion.p>
          </section>

          <section className="space-y-6">
            <motion.div
              className="border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-xl md:text-2xl font-medium text-foreground mb-2">
                Foundations in science & engineering
              </h2>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                Courses in analysis, algebra, mechanics, and electronics provide the mental models I use for problem
                solving in software: breaking down complexity, reasoning about constraints, and designing robust
                systems.
              </p>
            </motion.div>

            <motion.div
              className="border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.05 }}
            >
              <h2 className="text-xl md:text-2xl font-medium text-foreground mb-2">
                From theory to digital products
              </h2>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                I map what I learn in class to real projects — using software engineering, optimization, and numerical
                thinking to design AI‑assisted tools and complex web interfaces that stay fast, reliable, and
                maintainable.
              </p>
            </motion.div>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}

