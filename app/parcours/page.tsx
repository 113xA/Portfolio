"use client"

import { motion } from "framer-motion"
import { PageTransition } from "@/components/page-transition"
import { useLanguage } from "@/contexts/language-context"
import { useCmsPage } from "@/hooks/useCmsPage"
import {
  Briefcase,
  GraduationCap,
  Rocket,
  Music2,
  Users,
  Cpu,
  Code2,
  Sparkles,
  Calendar,
  MapPin,
  ExternalLink
} from "lucide-react"
import Link from "next/link"

const experience = {
  en: [
    {
      id: "frogtech",
      role: "Member",
      company: "Frog Tech",
      type: "ASBL",
      period: "2026 – Present",
      location: "Liège, Belgium",
      description: "Contributing to Frog Tech, a Liège nonprofit that helps small and student organizations adopt practical digital tools — web development, helpdesk, training, and products like Frog SCM and My Frog Map.",
      skills: ["Full-stack Development", "Web Architecture", "Helpdesk", "Training", "Product"],
      icon: Briefcase,
      href: "/frog-tech",
    },
    {
      id: "venturelab",
      role: "Incubated Founder",
      company: "VentureLab Belgium",
      type: "Incubator",
      period: "2024 – Present",
      location: "Liège, Belgium",
      description: "Incubation and acceleration at VentureLab Belgium. Transforming a technological vision into a solid business model at the heart of Liège's entrepreneurial ecosystem.",
      skills: ["Startup Development", "Business Negotiation", "Pitching"],
      icon: Rocket,
      href: "/venture-lab",
    },
    {
      id: "113xa",
      role: "DJ & Music Producer",
      company: "Axiom",
      type: "Artist",
      period: "2020 – Present",
      location: "Belgium",
      description: "Producing favela bass with surgical precision for massive impact. More than a passion — a laboratory for technical design and live energy.",
      skills: ["FL Studio", "Sound Design", "Live Performance", "Audio Engineering"],
      icon: Music2,
      href: "/artist",
    },
    {
      id: "centrale",
      role: "Student Engagement",
      company: "Centrale des Cours de la FSA ASBL",
      type: "Volunteer",
      period: "2023 – Present",
      location: "Liège, Belgium",
      description: "Contributing to student life and academic support at the Faculty of Applied Sciences.",
      skills: ["Leadership", "Organization", "Teamwork"],
      icon: Users,
    },
  ],
  fr: [
    {
      id: "frogtech",
      role: "Membre",
      company: "Frog Tech",
      type: "ASBL",
      period: "2026 – Présent",
      location: "Liège, Belgique",
      description: "Contribution à Frog Tech, ASBL liégeoise qui aide les petites structures et organisations étudiantes à adopter des outils numériques utiles — web, helpdesk, formations, et produits comme Frog SCM et My Frog Map.",
      skills: ["Développement Full-stack", "Architecture Web", "Helpdesk", "Formations", "Produit"],
      icon: Briefcase,
      href: "/frog-tech",
    },
    {
      id: "venturelab",
      role: "Fondateur Incubé",
      company: "VentureLab Belgium",
      type: "Incubateur",
      period: "2024 – Présent",
      location: "Liège, Belgique",
      description: "Incubation et accélération au VentureLab Belgium. Transformation d'une vision technologique en un business model solide au cœur de l'écosystème entrepreneurial liégeois.",
      skills: ["Développement Startup", "Négociation Commerciale", "Pitch"],
      icon: Rocket,
      href: "/venture-lab",
    },
    {
      id: "113xa",
      role: "DJ & Producteur Musical",
      company: "Axiom",
      type: "Artiste",
      period: "2020 – Présent",
      location: "Belgique",
      description: "Production de favela bass avec précision chirurgicale pour un impact massif. Plus qu'une passion — un laboratoire de conception technique et d'énergie live.",
      skills: ["FL Studio", "Sound Design", "Performance Live", "Ingénierie Audio"],
      icon: Music2,
      href: "/artist",
    },
    {
      id: "centrale",
      role: "Engagement Étudiant",
      company: "Centrale des Cours de la FSA ASBL",
      type: "Bénévole",
      period: "2023 – Présent",
      location: "Liège, Belgique",
      description: "Contribution à la vie étudiante et au soutien académique à la Faculté des Sciences Appliquées.",
      skills: ["Leadership", "Organisation", "Travail d'équipe"],
      icon: Users,
    },
  ],
}

const education = {
  en: [
    {
      id: "uliege",
      school: "University of Liège",
      degree: "Civil Engineering Degree",
      field: "Artificial Intelligence",
      period: "2024 – 2028",
      description: "Intensive curriculum focused on mathematical modeling, algorithmics, and complex problem solving. This engineering education is the technical foundation I bring to Frog Tech: transforming real constraints into fluid, robust, and useful digital tools.",
      activities: "N-Killer, Centrale des Cours, VentureLab",
      skills: ["Complex Project Management", "Data Analysis", "Mathematical Modeling", "Algorithm Design"],
      icon: GraduationCap,
    },
    {
      id: "ism",
      school: "Institut Sainte Marie Huy",
      degree: "CESS",
      field: "Mathematical Sciences",
      period: "2018 – 2024",
      description: "Education centered on exact sciences and intensive mathematics, forging my rigor of reasoning. This curriculum built the logical foundation necessary for my Civil Engineering studies and my understanding of complex systems.",
      skills: ["Analytical Skills", "Computer Science", "Problem Solving"],
      icon: GraduationCap,
    },
  ],
  fr: [
    {
      id: "uliege",
      school: "Université de Liège",
      degree: "Diplôme d'Ingénieur Civil",
      field: "Intelligence Artificielle",
      period: "2024 – 2028",
      description: "Cursus intensif axé sur la modélisation mathématique, l'algorithmique et la résolution de problèmes complexes. Cette formation d'ingénieur est le socle que j'apporte à Frog Tech : transformer des contraintes réelles en outils numériques fluides, robustes et utiles.",
      activities: "N-Killer, Centrale des Cours, VentureLab",
      skills: ["Gestion de Projets Complexes", "Analyse de Données", "Modélisation Mathématique", "Conception d'Algorithmes"],
      icon: GraduationCap,
    },
    {
      id: "ism",
      school: "Institut Sainte Marie Huy",
      degree: "CESS",
      field: "Sciences Mathématiques",
      period: "2018 – 2024",
      description: "Formation centrée sur les sciences exactes et les mathématiques intensives, ayant forgé ma rigueur de raisonnement. Ce cursus a construit le socle logique nécessaire à mes études d'Ingénieur Civil et à ma compréhension des systèmes complexes.",
      skills: ["Compétences Analytiques", "Informatique", "Résolution de Problèmes"],
      icon: GraduationCap,
    },
  ],
}

const skills = [
  "Full-stack Development",
  "Artificial Intelligence",
  "Web Architecture",
  "Automation",
  "Project Management",
  "React / Next.js",
  "TypeScript",
  "Node.js",
  "Python",
  "UI/UX Design",
]

function ExperienceCard({ item, index }: { item: typeof experience.en[0]; index: number }) {
  const Icon = item.icon
  const content = (
    <motion.div
      className="group relative border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm hover:border-primary/30 transition-colors"
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-2">
            <div>
              <h3 className="text-xl font-medium text-foreground">{item.role}</h3>
              <p className="text-primary font-medium">{item.company}</p>
            </div>
            <div className="flex flex-col md:items-end gap-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {item.period}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {item.location}
              </span>
            </div>
          </div>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-4">
            {item.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {item.skills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 text-xs bg-secondary/50 text-muted-foreground rounded-md"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
        {item.href && (
          <ExternalLink className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        )}
      </div>
    </motion.div>
  )

  if (item.href) {
    return <Link href={item.href}>{content}</Link>
  }
  return content
}

function EducationCard({ item, index }: { item: typeof education.en[0]; index: number }) {
  const Icon = item.icon
  const { t } = useLanguage()
  const cms = useCmsPage("parcours")
  const tx = (key: string) => cms(key, t(key))

  return (
    <motion.div
      className="relative border border-border/60 rounded-2xl p-6 md:p-8 bg-card/40 backdrop-blur-sm"
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-2">
            <div>
              <h3 className="text-xl font-medium text-foreground">{item.school}</h3>
              <p className="text-primary font-medium">{item.degree}, {item.field}</p>
            </div>
            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {item.period}
            </span>
          </div>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-4">
            {item.description}
          </p>
          {item.activities && (
            <p className="text-xs text-muted-foreground mb-3">
              <span className="font-medium">{tx("parcours.activities")}:</span> {item.activities}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {item.skills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 text-xs bg-secondary/50 text-muted-foreground rounded-md"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function ParcoursPage() {
  const { language, t } = useLanguage()
  const cms = useCmsPage("parcours")
  const tx = (key: string) => cms(key, t(key))
  const currentExperience = experience[language]
  const currentEducation = education[language]

  const aboutText = tx("parcours.aboutText")

  const valueProps = [
    {
      icon: Cpu,
      title: tx("parcours.aiEfficiency"),
      description: tx("parcours.aiEfficiencyDesc"),
    },
    {
      icon: Code2,
      title: tx("parcours.engineeringRigor"),
      description: tx("parcours.engineeringRigorDesc"),
    },
    {
      icon: Sparkles,
      title: tx("parcours.technicalCreative"),
      description: tx("parcours.technicalCreativeDesc"),
    },
  ]

  return (
    <PageTransition>
      <main className="min-h-screen bg-background pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          {/* Hero */}
          <section className="mb-16">
            <motion.p
              className="text-muted-foreground text-xs md:text-sm tracking-[0.3em] uppercase mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {tx("parcours.tagline")}
            </motion.p>
            <motion.h1
              className="text-4xl md:text-6xl lg:text-7xl font-light text-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {tx("parcours.hero")}
            </motion.h1>
            <motion.p
              className="text-muted-foreground text-lg md:text-xl max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {tx("parcours.description")}
            </motion.p>
          </section>

          {/* About */}
          <section className="mb-16">
            <motion.div
              className="border border-border/60 rounded-2xl p-6 md:p-10 bg-card/40 backdrop-blur-sm"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-medium text-foreground mb-4">{tx("parcours.about")}</h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {aboutText}
              </p>
              <h3 className="text-lg font-medium text-foreground mb-6">{tx("parcours.whatIBring")}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {valueProps.map((prop, i) => {
                  const Icon = prop.icon
                  return (
                    <motion.div
                      key={prop.title}
                      className="space-y-3"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.1 }}
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <h4 className="font-medium text-foreground">{prop.title}</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{prop.description}</p>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          </section>

          {/* Experience */}
          <section className="mb-16">
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Briefcase className="w-6 h-6 text-primary" />
              {tx("parcours.experience")}
            </motion.h2>
            <div className="space-y-6">
              {currentExperience.map((item, i) => (
                <ExperienceCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="mb-16">
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <GraduationCap className="w-6 h-6 text-primary" />
              {tx("parcours.education")}
            </motion.h2>
            <div className="space-y-6">
              {currentEducation.map((item, i) => (
                <EducationCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </section>

          {/* Skills */}
          <section>
            <motion.h2
              className="text-2xl font-medium text-foreground mb-8 flex items-center gap-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Code2 className="w-6 h-6 text-primary" />
              {tx("parcours.skills")}
            </motion.h2>
            <motion.div
              className="flex flex-wrap gap-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {skills.map((skill, i) => (
                <motion.span
                  key={skill}
                  className="px-4 py-2 bg-card/60 border border-border/50 rounded-lg text-foreground text-sm font-medium"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  whileHover={{ scale: 1.05, backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
                >
                  {skill}
                </motion.span>
              ))}
            </motion.div>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
