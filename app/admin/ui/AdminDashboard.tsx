"use client"

import { FormEvent, useState, useEffect } from "react"
import Link from "next/link"
import { hubContent } from "@/content/hub"
import { parcoursContent } from "@/content/parcours"
import { opusContent } from "@/content/opus"
import { studiesContent } from "@/content/studies"
import { ventureLabContent } from "@/content/venture-lab"
import { useLanguage } from "@/contexts/language-context"
import {
  getMessages,
  markAsRead,
  markAllAsRead,
  deleteMessage,
  getUnreadCount,
  type ContactMessage,
} from "@/lib/messages"
import {
  Mail,
  MailOpen,
  Trash2,
  CheckCheck,
  Clock,
  User,
  AtSign,
  ExternalLink,
  Home,
  Briefcase,
  Music,
  GraduationCap,
  Rocket,
  Route,
  Save,
  Check,
  RefreshCw,
  Settings,
  FileText,
  BarChart3,
  Copy,
} from "lucide-react"

// Quick Links Section
function QuickLinksSection({ t }: { t: (key: string) => string }) {
  const pages = [
    { href: "/", label: "Hub", icon: Home },
    { href: "/opus", label: "OPUS", icon: Briefcase },
    { href: "/artist", label: "Artist", icon: Music },
    { href: "/studies", label: "Studies", icon: GraduationCap },
    { href: "/venture-lab", label: "Venture Lab", icon: Rocket },
    { href: "/parcours", label: "Parcours", icon: Route },
  ]

  return (
    <section className="border border-border/60 rounded-2xl p-6 bg-card/50">
      <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em] mb-4">
        {t("admin.quickLinks")}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {pages.map((page) => {
          const Icon = page.icon
          return (
            <Link
              key={page.href}
              href={page.href}
              target="_blank"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border/40 bg-background/50 hover:bg-foreground/5 hover:border-border transition-colors group"
            >
              <Icon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {page.label}
              </span>
              <ExternalLink className="w-3 h-3 text-muted-foreground/50 ml-auto" />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

// Messages Section
function MessagesSection({ t }: { t: (key: string) => string }) {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)

  useEffect(() => {
    setMessages(getMessages())
    setUnreadCount(getUnreadCount())
  }, [])

  const refreshMessages = () => {
    setMessages(getMessages())
    setUnreadCount(getUnreadCount())
  }

  const handleMarkAsRead = (id: string) => {
    markAsRead(id)
    refreshMessages()
  }

  const handleMarkAllAsRead = () => {
    markAllAsRead()
    refreshMessages()
  }

  const handleDelete = (id: string) => {
    if (confirm(t("admin.confirmDeleteMessage"))) {
      deleteMessage(id)
      refreshMessages()
      if (expandedId === id) setExpandedId(null)
    }
  }

  const handleClearAll = () => {
    if (confirm(t("admin.confirmDeleteAll"))) {
      messages.forEach((m) => deleteMessage(m.id))
      refreshMessages()
      setExpandedId(null)
    }
  }

  const copyEmail = (email: string) => {
    navigator.clipboard.writeText(email)
    setCopiedEmail(email)
    setTimeout(() => setCopiedEmail(null), 2000)
  }

  const toggleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null)
    } else {
      setExpandedId(id)
      if (!messages.find((m) => m.id === id)?.read) {
        handleMarkAsRead(id)
      }
    }
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return t("admin.justNow")
    if (diffMins < 60) return `${diffMins}m`
    if (diffHours < 24) return `${diffHours}h`
    if (diffDays < 7) return `${diffDays}d`
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
            {t("admin.contactMessages")}
          </h2>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
              {unreadCount} {t("admin.new")}
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            ({messages.length} {t("admin.total")})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refreshMessages}
            className="p-1.5 rounded-md hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors"
            title={t("admin.refresh")}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {messages.length > 0 && unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              {t("admin.markAllRead")}
            </button>
          )}
          {messages.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 text-xs text-red-500/70 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t("admin.clearAll")}
            </button>
          )}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="py-12 text-center">
          <Mail className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">{t("admin.noMessages")}</p>
          <p className="text-xs text-muted-foreground/70 mt-1">
            {t("admin.noMessagesDesc")}
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`border rounded-lg transition-all ${
                msg.read
                  ? "border-border/40 bg-background/50"
                  : "border-primary/30 bg-primary/5"
              }`}
            >
              <button
                onClick={() => toggleExpand(msg.id)}
                className="w-full px-4 py-3 flex items-start gap-3 text-left"
              >
                <div className="mt-0.5">
                  {msg.read ? (
                    <MailOpen className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <Mail className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-foreground">
                      {msg.name}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {msg.email}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                    {msg.message}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                  <Clock className="w-3 h-3" />
                  {formatDate(msg.timestamp)}
                </div>
              </button>

              {expandedId === msg.id && (
                <div className="px-4 pb-4 border-t border-border/40 mt-1 pt-3">
                  <div className="space-y-3">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        {msg.name}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <AtSign className="w-3.5 h-3.5" />
                        <a href={`mailto:${msg.email}`} className="hover:text-foreground transition-colors">
                          {msg.email}
                        </a>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(msg.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed bg-muted/30 p-3 rounded-md">
                      {msg.message}
                    </p>
                    <div className="flex items-center gap-2 pt-2 flex-wrap">
                      <a
                        href={`mailto:${msg.email}?subject=Re: OPUS Inquiry&body=%0A%0A---%0AOriginal message from ${msg.name}:%0A${msg.message}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-foreground text-background text-xs font-medium hover:opacity-90 transition-opacity"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {t("admin.replyEmail")}
                      </a>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          copyEmail(msg.email)
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border/60 text-xs text-muted-foreground hover:text-foreground hover:border-border transition-colors"
                      >
                        {copiedEmail === msg.email ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-500" />
                            {t("admin.copied")}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            {t("admin.copyEmail")}
                          </>
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(msg.id)
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border/60 text-xs text-muted-foreground hover:text-red-500 hover:border-red-500/50 transition-colors ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("admin.delete")}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

// Artist Stats Editor
function ArtistStatsSection({
  stats,
  onUpdate,
  t,
}: {
  stats: { releases: string; plays: string; listeners: string; years: string }
  onUpdate: (stats: { releases: string; plays: string; listeners: string; years: string }) => void
  t: (key: string) => string
}) {
  return (
    <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
      <div className="flex items-center gap-3">
        <BarChart3 className="w-5 h-5 text-muted-foreground" />
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
          {t("admin.artistStats")}
        </h2>
      </div>
      <p className="text-xs text-muted-foreground">
        {t("admin.artistStatsDesc")}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.releases")}
          </label>
          <input
            value={stats.releases}
            onChange={(e) => onUpdate({ ...stats, releases: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
            placeholder="7"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.plays")}
          </label>
          <input
            value={stats.plays}
            onChange={(e) => onUpdate({ ...stats, plays: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
            placeholder="13.5K"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.listeners")}
          </label>
          <input
            value={stats.listeners}
            onChange={(e) => onUpdate({ ...stats, listeners: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
            placeholder="38"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.yearsActive")}
          </label>
          <input
            value={stats.years}
            onChange={(e) => onUpdate({ ...stats, years: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
            placeholder="3"
          />
        </div>
      </div>
    </section>
  )
}

// Hub Cards Editor
function HubCardsSection({
  cards,
  onUpdate,
  t,
}: {
  cards: { opus: string; artist: string; studies: string; venturelab: string }
  onUpdate: (cards: { opus: string; artist: string; studies: string; venturelab: string }) => void
  t: (key: string) => string
}) {
  return (
    <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
      <div className="flex items-center gap-3">
        <FileText className="w-5 h-5 text-muted-foreground" />
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
          {t("admin.hubCardSubtitles")}
        </h2>
      </div>
      <p className="text-xs text-muted-foreground">
        {t("admin.hubCardSubtitlesDesc")}
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.opusCard")}
          </label>
          <input
            value={cards.opus}
            onChange={(e) => onUpdate({ ...cards, opus: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.artistCard")}
          </label>
          <input
            value={cards.artist}
            onChange={(e) => onUpdate({ ...cards, artist: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.studiesCard")}
          </label>
          <input
            value={cards.studies}
            onChange={(e) => onUpdate({ ...cards, studies: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
            {t("admin.venturelabCard")}
          </label>
          <input
            value={cards.venturelab}
            onChange={(e) => onUpdate({ ...cards, venturelab: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
          />
        </div>
      </div>
    </section>
  )
}

export function AdminDashboard() {
  const { t } = useLanguage()
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle")

  // Hub content
  const [heroTagline, setHeroTagline] = useState(hubContent.heroTagline)
  const [heroSubtitle, setHeroSubtitle] = useState(hubContent.heroSubtitle)
  const [hubSectionTitle, setHubSectionTitle] = useState(hubContent.hubSectionTitle)
  const [hubSectionBody, setHubSectionBody] = useState(hubContent.hubSectionBody)

  // Hub cards
  const [hubCards, setHubCards] = useState({
    opus: hubContent.cards[0].subtitle,
    artist: hubContent.cards[1].subtitle,
    studies: hubContent.cards[2].subtitle,
    venturelab: hubContent.cards[3].subtitle,
  })

  // Parcours content
  const [parcoursIntroTitle, setParcoursIntroTitle] = useState(parcoursContent.introTitle)
  const [parcoursIntroBody, setParcoursIntroBody] = useState(parcoursContent.introBody)

  // Artist stats
  const [artistStats, setArtistStats] = useState({
    releases: "7",
    plays: "13.5K",
    listeners: "38",
    years: "3",
  })

  // OPUS content
  const [opusHero, setOpusHero] = useState({
    tagline: opusContent.tagline,
    hero: opusContent.hero,
    heroItalic: opusContent.heroItalic,
    description: opusContent.description,
  })
  const [opusStats, setOpusStats] = useState({
    projects: opusContent.stats.projects,
    satisfaction: opusContent.stats.satisfaction,
    countries: opusContent.stats.countries,
  })
  const [opusContact, setOpusContact] = useState({
    title: opusContent.contactTitle,
    description: opusContent.contactDesc,
  })

  // Studies content
  const [studiesHero, setStudiesHero] = useState({
    tagline: studiesContent.tagline,
    hero: studiesContent.hero,
    heroItalic: studiesContent.heroItalic,
    description: studiesContent.description,
  })
  const [studiesInsights, setStudiesInsights] = useState({
    foundationsTitle: studiesContent.foundationsTitle,
    foundationsDesc: studiesContent.foundationsDesc,
    theoryTitle: studiesContent.theoryTitle,
    theoryDesc: studiesContent.theoryDesc,
    researchTitle: studiesContent.researchTitle,
    researchDesc: studiesContent.researchDesc,
  })

  // Venture Lab content
  const [ventureLabHero, setVentureLabHero] = useState({
    tagline: ventureLabContent.tagline,
    hero: ventureLabContent.hero,
    heroItalic: ventureLabContent.heroItalic,
    heroSuffix: ventureLabContent.heroSuffix,
    description: ventureLabContent.description,
  })
  const [ventureLabPhases, setVentureLabPhases] = useState({
    phase1Title: ventureLabContent.phase1Title,
    phase1Desc: ventureLabContent.phase1Desc,
    phase2Title: ventureLabContent.phase2Title,
    phase2Desc: ventureLabContent.phase2Desc,
    phase3Title: ventureLabContent.phase3Title,
    phase3Desc: ventureLabContent.phase3Desc,
    phase4Title: ventureLabContent.phase4Title,
    phase4Desc: ventureLabContent.phase4Desc,
  })
  const [ventureLabLearnings, setVentureLabLearnings] = useState({
    learning1: ventureLabContent.learning1,
    learning1Desc: ventureLabContent.learning1Desc,
    learning2: ventureLabContent.learning2,
    learning2Desc: ventureLabContent.learning2Desc,
    learning3: ventureLabContent.learning3,
    learning3Desc: ventureLabContent.learning3Desc,
    learning4: ventureLabContent.learning4,
    learning4Desc: ventureLabContent.learning4Desc,
  })

  // Load saved values on mount
  useEffect(() => {
    if (typeof window === "undefined") return
    const saved = localStorage.getItem("portfolio-admin-overrides")
    if (saved) {
      try {
        const data = JSON.parse(saved)
        if (data.hub) {
          if (data.hub.heroTagline) setHeroTagline(data.hub.heroTagline)
          if (data.hub.heroSubtitle) setHeroSubtitle(data.hub.heroSubtitle)
          if (data.hub.hubSectionTitle) setHubSectionTitle(data.hub.hubSectionTitle)
          if (data.hub.hubSectionBody) setHubSectionBody(data.hub.hubSectionBody)
          if (data.hub.cards) setHubCards(data.hub.cards)
        }
        if (data.parcours) {
          if (data.parcours.introTitle) setParcoursIntroTitle(data.parcours.introTitle)
          if (data.parcours.introBody) setParcoursIntroBody(data.parcours.introBody)
        }
        if (data.artist) {
          setArtistStats(data.artist)
        }
        if (data.opus) {
          if (data.opus.hero) setOpusHero(data.opus.hero)
          if (data.opus.stats) setOpusStats(data.opus.stats)
          if (data.opus.contact) setOpusContact(data.opus.contact)
        }
        if (data.studies) {
          if (data.studies.hero) setStudiesHero(data.studies.hero)
          if (data.studies.insights) setStudiesInsights(data.studies.insights)
        }
        if (data.ventureLab) {
          if (data.ventureLab.hero) setVentureLabHero(data.ventureLab.hero)
          if (data.ventureLab.phases) setVentureLabPhases(data.ventureLab.phases)
          if (data.ventureLab.learnings) setVentureLabLearnings(data.ventureLab.learnings)
        }
      } catch {
        // Ignore parse errors
      }
    }
  }, [])

  const handleSave = () => {
    setSaveStatus("saving")

    const payload = {
      hub: {
        heroTagline,
        heroSubtitle,
        hubSectionTitle,
        hubSectionBody,
        cards: hubCards,
      },
      parcours: {
        introTitle: parcoursIntroTitle,
        introBody: parcoursIntroBody,
      },
      artist: artistStats,
      opus: {
        hero: opusHero,
        stats: opusStats,
        contact: opusContact,
      },
      studies: {
        hero: studiesHero,
        insights: studiesInsights,
      },
      ventureLab: {
        hero: ventureLabHero,
        phases: ventureLabPhases,
        learnings: ventureLabLearnings,
      },
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("portfolio-admin-overrides", JSON.stringify(payload))
    }

    setTimeout(() => {
      setSaveStatus("saved")
      setTimeout(() => setSaveStatus("idle"), 2000)
    }, 300)
  }

  return (
    <main className="min-h-screen bg-background pt-20 pb-24 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-medium text-foreground flex items-center gap-3">
              <Settings className="w-6 h-6" />
              {t("admin.dashboard")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t("admin.dashboardDesc")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof document !== "undefined") {
                  document.cookie = "admin_auth=; path=/; Max-Age=0; SameSite=Strict"
                }
                window.location.href = "/admin"
              }}
              className="rounded-full border border-border/60 px-4 py-1.5 text-xs text-muted-foreground hover:bg-foreground/5 transition-colors"
            >
              {t("admin.logout")}
            </button>
          </div>
        </header>

        {/* Quick Links */}
        <QuickLinksSection t={t} />

        {/* Messages Section */}
        <MessagesSection t={t} />

        {/* Content Editing Sections */}
        <div className="space-y-6">
          <h2 className="text-lg font-medium text-foreground flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {t("admin.contentEditor")}
          </h2>

          {/* Hub Hero */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.hubHero")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.taglineLabel")}
                </label>
                <input
                  value={heroTagline}
                  onChange={(e) => setHeroTagline(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.subtitleLabel")}
                </label>
                <textarea
                  rows={2}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* Hub Cards */}
          <HubCardsSection cards={hubCards} onUpdate={setHubCards} t={t} />

          {/* Hub Router Section */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.hubBottomSection")}
            </h3>
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.titleLabel")}
                </label>
                <input
                  value={hubSectionTitle}
                  onChange={(e) => setHubSectionTitle(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.bodyLabel")}
                </label>
                <textarea
                  rows={3}
                  value={hubSectionBody}
                  onChange={(e) => setHubSectionBody(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* Artist Stats */}
          <ArtistStatsSection stats={artistStats} onUpdate={setArtistStats} t={t} />

          {/* Parcours */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.parcoursIntro")}
            </h3>
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.titleLabel")}
                </label>
                <input
                  value={parcoursIntroTitle}
                  onChange={(e) => setParcoursIntroTitle(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.bodyLabel")}
                </label>
                <textarea
                  rows={3}
                  value={parcoursIntroBody}
                  onChange={(e) => setParcoursIntroBody(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* OPUS Hero */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.opusHero")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.taglineLabel")}
                </label>
                <input
                  value={opusHero.tagline}
                  onChange={(e) => setOpusHero({ ...opusHero, tagline: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroLabel")}
                </label>
                <input
                  value={opusHero.hero}
                  onChange={(e) => setOpusHero({ ...opusHero, hero: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroItalicLabel")}
                </label>
                <input
                  value={opusHero.heroItalic}
                  onChange={(e) => setOpusHero({ ...opusHero, heroItalic: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.descriptionLabel")}
                </label>
                <textarea
                  rows={2}
                  value={opusHero.description}
                  onChange={(e) => setOpusHero({ ...opusHero, description: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* OPUS Stats */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.opusStats")}
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.projectsLabel")}
                </label>
                <input
                  value={opusStats.projects}
                  onChange={(e) => setOpusStats({ ...opusStats, projects: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.satisfactionLabel")}
                </label>
                <input
                  value={opusStats.satisfaction}
                  onChange={(e) => setOpusStats({ ...opusStats, satisfaction: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.countriesLabel")}
                </label>
                <input
                  value={opusStats.countries}
                  onChange={(e) => setOpusStats({ ...opusStats, countries: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* OPUS Contact */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.opusContact")}
            </h3>
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.titleLabel")}
                </label>
                <input
                  value={opusContact.title}
                  onChange={(e) => setOpusContact({ ...opusContact, title: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.descriptionLabel")}
                </label>
                <textarea
                  rows={2}
                  value={opusContact.description}
                  onChange={(e) => setOpusContact({ ...opusContact, description: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* Studies Hero */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.studiesHero")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.taglineLabel")}
                </label>
                <input
                  value={studiesHero.tagline}
                  onChange={(e) => setStudiesHero({ ...studiesHero, tagline: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroLabel")}
                </label>
                <input
                  value={studiesHero.hero}
                  onChange={(e) => setStudiesHero({ ...studiesHero, hero: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroItalicLabel")}
                </label>
                <input
                  value={studiesHero.heroItalic}
                  onChange={(e) => setStudiesHero({ ...studiesHero, heroItalic: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.descriptionLabel")}
                </label>
                <textarea
                  rows={2}
                  value={studiesHero.description}
                  onChange={(e) => setStudiesHero({ ...studiesHero, description: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* Studies Insights */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.studiesInsights")}
            </h3>
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                    {t("admin.foundationsTitle")}
                  </label>
                  <input
                    value={studiesInsights.foundationsTitle}
                    onChange={(e) => setStudiesInsights({ ...studiesInsights, foundationsTitle: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                    {t("admin.foundationsDesc")}
                  </label>
                  <textarea
                    rows={2}
                    value={studiesInsights.foundationsDesc}
                    onChange={(e) => setStudiesInsights({ ...studiesInsights, foundationsDesc: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                    {t("admin.theoryTitle")}
                  </label>
                  <input
                    value={studiesInsights.theoryTitle}
                    onChange={(e) => setStudiesInsights({ ...studiesInsights, theoryTitle: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                    {t("admin.theoryDesc")}
                  </label>
                  <textarea
                    rows={2}
                    value={studiesInsights.theoryDesc}
                    onChange={(e) => setStudiesInsights({ ...studiesInsights, theoryDesc: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                    {t("admin.researchTitle")}
                  </label>
                  <input
                    value={studiesInsights.researchTitle}
                    onChange={(e) => setStudiesInsights({ ...studiesInsights, researchTitle: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                    {t("admin.researchDesc")}
                  </label>
                  <textarea
                    rows={2}
                    value={studiesInsights.researchDesc}
                    onChange={(e) => setStudiesInsights({ ...studiesInsights, researchDesc: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Venture Lab Hero */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.ventureLabHero")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.taglineLabel")}
                </label>
                <input
                  value={ventureLabHero.tagline}
                  onChange={(e) => setVentureLabHero({ ...ventureLabHero, tagline: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroLabel")}
                </label>
                <input
                  value={ventureLabHero.hero}
                  onChange={(e) => setVentureLabHero({ ...ventureLabHero, hero: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroItalicLabel")}
                </label>
                <input
                  value={ventureLabHero.heroItalic}
                  onChange={(e) => setVentureLabHero({ ...ventureLabHero, heroItalic: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.heroSuffixLabel")}
                </label>
                <input
                  value={ventureLabHero.heroSuffix}
                  onChange={(e) => setVentureLabHero({ ...ventureLabHero, heroSuffix: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                  {t("admin.descriptionLabel")}
                </label>
                <textarea
                  rows={2}
                  value={ventureLabHero.description}
                  onChange={(e) => setVentureLabHero({ ...ventureLabHero, description: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                />
              </div>
            </div>
          </section>

          {/* Venture Lab Phases */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.ventureLabPhases")}
            </h3>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((phase) => (
                <div key={phase} className="grid gap-3 md:grid-cols-2 pb-4 border-b border-border/30 last:border-0 last:pb-0">
                  <div className="space-y-2">
                    <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                      {t("admin.phaseTitle").replace("{n}", String(phase))}
                    </label>
                    <input
                      value={(ventureLabPhases as Record<string, string>)[`phase${phase}Title`]}
                      onChange={(e) => setVentureLabPhases({ ...ventureLabPhases, [`phase${phase}Title`]: e.target.value })}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                      {t("admin.phaseDesc").replace("{n}", String(phase))}
                    </label>
                    <textarea
                      rows={2}
                      value={(ventureLabPhases as Record<string, string>)[`phase${phase}Desc`]}
                      onChange={(e) => setVentureLabPhases({ ...ventureLabPhases, [`phase${phase}Desc`]: e.target.value })}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Venture Lab Learnings */}
          <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.ventureLabLearnings")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((num) => (
                <div key={num} className="space-y-2">
                  <div className="space-y-2">
                    <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                      {t("admin.learningTitle").replace("{n}", String(num))}
                    </label>
                    <input
                      value={(ventureLabLearnings as Record<string, string>)[`learning${num}`]}
                      onChange={(e) => setVentureLabLearnings({ ...ventureLabLearnings, [`learning${num}`]: e.target.value })}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                      {t("admin.learningDesc").replace("{n}", String(num))}
                    </label>
                    <input
                      value={(ventureLabLearnings as Record<string, string>)[`learning${num}Desc`]}
                      onChange={(e) => setVentureLabLearnings({ ...ventureLabLearnings, [`learning${num}Desc`]: e.target.value })}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Settings Section */}
        <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
              {t("admin.settings")}
            </h2>
          </div>
          <p className="text-xs text-muted-foreground mb-2">
            {t("admin.settingsDescBefore")}<code className="bg-muted px-1.5 py-0.5 rounded">password</code>{t("admin.settingsDescAfter")}
          </p>
          <form
            className="space-y-3 max-w-sm"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              const newPassword = formData.get("newPassword")
              if (typeof newPassword === "string" && newPassword.length >= 4 && typeof window !== "undefined") {
                window.localStorage.setItem("admin_pw", newPassword)
                alert(t("admin.passwordUpdated"))
                e.currentTarget.reset()
              }
            }}
          >
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                {t("admin.newPassword")}
              </label>
              <input
                name="newPassword"
                type="password"
                minLength={4}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
                placeholder="••••••"
              />
            </div>
            <button
              type="submit"
              className="rounded-full border border-border/60 px-5 py-2 text-xs font-medium text-foreground hover:bg-foreground/5 transition-colors"
            >
              {t("admin.changePassword")}
            </button>
          </form>
        </section>

        {/* Sticky Save Button */}
        <div className="sticky bottom-6 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saveStatus === "saving"}
            className="rounded-full bg-foreground text-background text-sm font-medium px-6 py-2.5 hover:opacity-90 transition-all shadow-lg flex items-center gap-2 disabled:opacity-50"
          >
            {saveStatus === "saving" ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                {t("admin.saving")}
              </>
            ) : saveStatus === "saved" ? (
              <>
                <Check className="w-4 h-4" />
                {t("admin.saved")}
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {t("admin.saveAll")}
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  )
}
