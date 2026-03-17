"use client"

import { motion } from "framer-motion"
import { PageTransition } from "@/components/page-transition"
import { useLanguage } from "@/contexts/language-context"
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
      id: "opus",
      role: "Co-founder",
      company: "Opus",
      type: "Independent",
      period: "June 2024 – Present",
      location: "Liège, Belgium",
      description: "AI-boosted digital solutions. Leading the vision and technical development of an AI-driven web design studio building complex, high-end web applications.",
      skills: ["AI Integration", "Full-stack Development", "Web Architecture", "Automation", "Project Management"],
      icon: Briefcase,
      href: "/opus",
    },
    {
      id: "venturelab",
      role: "Incubated Founder",
      company: "VentureLab Belgium",
      type: "Incubator",
      period: "2024 – Present",
      location: "Liège, Belgium",
      description: "Incubation and acceleration of Opus. Transforming a technological vision into a solid business model at the heart of Liège's entrepreneurial ecosystem.",
      skills: ["Startup Development", "Business Negotiation", "Pitching"],
      icon: Rocket,
      href: "/venture-lab",
    },
    {
      id: "113xa",
      role: "DJ & Music Producer",
      company: "113xA",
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
      id: "opus",
      role: "Co-fondateur",
      company: "Opus",
      type: "Indépendant",
      period: "Juin 2024 – Présent",
      location: "Liège, Belgique",
      description: "Solutions digitales boostées à l'IA. Direction de la vision et du développement technique d'un studio web IA créant des applications web complexes et haut de gamme.",
      skills: ["Intégration IA", "Développement Full-stack", "Architecture Web", "Automatisation", "Gestion de Projet"],
      icon: Briefcase,
      href: "/opus",
    },
    {
      id: "venturelab",
      role: "Fondateur Incubé",
      company: "VentureLab Belgium",
      type: "Incubateur",
      period: "2024 – Présent",
      location: "Liège, Belgique",
      description: "Incubation et accélération d'Opus. Transformation d'une vision technologique en un business model solide au cœur de l'écosystème entrepreneurial liégeois.",
      skills: ["Développement Startup", "Négociation Commerciale", "Pitch"],
      icon: Rocket,
      href: "/venture-lab",
    },
    {
      id: "113xa",
      role: "DJ & Producteur Musical",
      company: "113xA",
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
      description: "Intensive curriculum focused on mathematical modeling, algorithmics, and complex problem solving. This engineering education combines the technical foundation of my approach at Opus: transforming business challenges into fluid, robust, and AI-optimized web architectures.",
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
      description: "Cursus intensif axé sur la modélisation mathématique, l'algorithmique et la résolution de problèmes complexes. Cette formation d'ingénieur combine le socle technique de mon approche chez Opus : transformer des défis business en architectures web fluides, robustes et optimisées par l'IA.",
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
              <span className="font-medium">{t("parcours.activities")}:</span> {item.activities}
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
  const currentExperience = experience[language]
  const currentEducation = education[language]

  const aboutText = language === "en"
    ? "Why choose between freelance agility and agency excellence? At Opus, we break this compromise. As a Civil Engineer and co-founder, my mission is to transform technical complexity into fluid, robust, and aesthetic web solutions."
    : "Pourquoi choisir entre l'agilité d'un freelance et l'excellence d'une agence ? Chez Opus, nous brisons ce compromis. En tant qu'Ingénieur Civil et co-fondateur, ma mission est de transformer la complexité technique en solutions web fluides, robustes et esthétiques."

  const valueProps = language === "en"
    ? [
        {
          icon: Cpu,
          title: "AI-Augmented Efficiency",
          description: "We automate repetitive development tasks to focus on what matters: your solution's architecture and user experience.",
        },
        {
          icon: Code2,
          title: "Engineering Rigor",
          description: "I approach every line of code with an analytical and structural mindset. No quick fixes, but systems designed to last and scale.",
        },
        {
          icon: Sparkles,
          title: "Technical & Creative Execution",
          description: "Producing audio (113xA) in parallel, I see code as composition. Technical precision means nothing without a clear message or emotion.",
        },
      ]
    : [
        {
          icon: Cpu,
          title: "Efficacité Augmentée par l'IA",
          description: "Nous automatisons les tâches répétitives du développement pour nous concentrer sur l'essentiel : l'architecture de votre solution et l'expérience utilisateur.",
        },
        {
          icon: Code2,
          title: "Rigueur d'Ingénieur",
          description: "J'aborde chaque ligne de code avec une approche analytique et structurelle. Pas de quick fixes, mais des systèmes conçus pour durer et passer à l'échelle.",
        },
        {
          icon: Sparkles,
          title: "Exécution Technique & Créative",
          description: "Produisant de l'audio (113xA) en parallèle, je vois le code comme une composition. La précision technique n'est rien sans un message ou une émotion claire.",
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
              {t("parcours.tagline")}
            </motion.p>
            <motion.h1
              className="text-4xl md:text-6xl lg:text-7xl font-light text-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {t("parcours.hero")}
            </motion.h1>
            <motion.p
              className="text-muted-foreground text-lg md:text-xl max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {t("parcours.description")}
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
              <h2 className="text-2xl font-medium text-foreground mb-4">{t("parcours.about")}</h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {aboutText}
              </p>
              <h3 className="text-lg font-medium text-foreground mb-6">{t("parcours.whatIBring")}</h3>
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
              {t("parcours.experience")}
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
              {t("parcours.education")}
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
              {t("parcours.skills")}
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
