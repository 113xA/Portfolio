"use client"

import { motion } from "framer-motion"
import { useRef } from "react"
import { ExternalLink } from "lucide-react"

const projects = [
  { title: "Lumina", category: "E-Commerce", year: "2025", color: "from-blue-500/20 to-cyan-500/20" },
  { title: "Vertex", category: "SaaS Platform", year: "2025", color: "from-emerald-500/20 to-teal-500/20" },
  { title: "Nebula", category: "Web3 App", year: "2024", color: "from-violet-500/20 to-purple-500/20" },
  { title: "Aurora", category: "Brand Identity", year: "2024", color: "from-orange-500/20 to-amber-500/20" },
  { title: "Zenith", category: "Mobile App", year: "2024", color: "from-rose-500/20 to-pink-500/20" },
]

export default function OpusHorizontalGallery() {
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
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.05 }}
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
