"use client"

export const dynamic = "force-dynamic"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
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
  BarChart3,
} from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import {
  getMessages,
  markAsRead,
  markAllAsRead,
  deleteMessage,
  getUnreadCount,
  type ContactMessage,
} from "@/lib/messages"

interface DatabaseStats {
  totalEntries: number
  languages: string[]
  categories: Record<string, { en: boolean; fr: boolean }>
  lastUpdated: string
}

const categories = [
  { name: "Hub", href: "/admin/dashboard/hub", icon: Home },
  { name: "Opus", href: "/admin/dashboard/opus", icon: Briefcase },
  { name: "Artist (113xA)", href: "/admin/dashboard/artist", icon: Music },
  { name: "Studies", href: "/admin/dashboard/studies", icon: GraduationCap },
  { name: "Venture Lab", href: "/admin/dashboard/venture-lab", icon: Rocket },
  { name: "Parcours", href: "/admin/dashboard/parcours", icon: Route },
]

function StatsCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-border/50 rounded-xl p-6 bg-card/50 backdrop-blur"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
          <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  )
}

function QuickLinksSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="border border-border/50 rounded-xl p-6 bg-card/50"
    >
      <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em] mb-6">
        Category Editors
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {categories.map((cat, idx) => {
          const Icon = cat.icon
          return (
            <Link key={cat.href} href={cat.href}>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group flex flex-col items-center justify-center p-4 rounded-lg border border-border/30 bg-background/50 hover:bg-primary/5 hover:border-primary/30 transition-all cursor-pointer"
              >
                <Icon className="w-6 h-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-medium text-foreground text-center group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
              </motion.div>
            </Link>
          )
        })}
      </div>
    </motion.section>
  )
}

function MessagesSection({ t }: { t: (key: string) => string }) {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const msgs = getMessages()
    setMessages(msgs.slice(0, 5))
    setUnreadCount(getUnreadCount())
  }, [])

  const handleMarkAsRead = (id: string) => {
    markAsRead(id)
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, isRead: true } : msg))
    )
    setUnreadCount(getUnreadCount())
  }

  const handleDelete = (id: string) => {
    deleteMessage(id)
    setMessages((prev) => prev.filter((msg) => msg.id !== id))
    setUnreadCount(getUnreadCount())
  }

  const handleMarkAllAsRead = () => {
    markAllAsRead()
    setMessages((prev) => prev.map((msg) => ({ ...msg, isRead: true })))
    setUnreadCount(0)
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="border border-border/50 rounded-xl p-6 bg-card/50"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
          {t("admin.recentMessages")} {unreadCount > 0 && `(${unreadCount})`}
        </h2>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1"
          >
            <CheckCheck className="w-3 h-3" />
            Mark all read
          </button>
        )}
      </div>

      {messages.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">
          {t("admin.noMessages")}
        </p>
      ) : (
        <div className="space-y-2">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-3 rounded-lg border border-border/30 group hover:border-primary/30 transition-all ${
                message.isRead ? "bg-background/30" : "bg-primary/5 border-primary/30"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <p className="text-sm font-medium text-foreground truncate">
                      {message.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <AtSign className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    <p className="text-xs text-muted-foreground truncate">{message.email}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {message.message}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <time className="text-xs text-muted-foreground">
                      {new Date(message.timestamp).toLocaleDateString()}
                    </time>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleMarkAsRead(message.id)}
                    className="p-1 rounded hover:bg-foreground/10 transition-colors"
                    title={message.isRead ? "Mark unread" : "Mark read"}
                  >
                    {message.isRead ? (
                      <MailOpen className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Mail className="w-4 h-4 text-primary" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(message.id)}
                    className="p-1 rounded hover:bg-red-500/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500/50 hover:text-red-500" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.section>
  )
}

export default function AdminDashboard() {
  const { t } = useLanguage()
  const [stats, setStats] = useState<DatabaseStats>({
    totalEntries: 6,
    languages: ["en", "fr"],
    categories: {
      hub: { en: true, fr: true },
      opus: { en: true, fr: true },
      artist: { en: true, fr: true },
      studies: { en: true, fr: true },
      "venture-lab": { en: true, fr: true },
      parcours: { en: true, fr: true },
    },
    lastUpdated: new Date().toISOString(),
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          {t("admin.dashboard")}
        </h1>
        <p className="text-muted-foreground">{t("admin.dashboardDesc")}</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard
          title="Total Categories"
          value={stats.totalEntries}
          icon={BarChart3}
          color="bg-blue-500/10 text-blue-600"
        />
        <StatsCard
          title="Languages"
          value={stats.languages.length}
          icon={BarChart3}
          color="bg-purple-500/10 text-purple-600"
        />
        <StatsCard
          title="Status"
          value="Ready"
          icon={BarChart3}
          color="bg-green-500/10 text-green-600"
        />
      </div>

      {/* Quick Links */}
      <QuickLinksSection />

      {/* Messages */}
      <MessagesSection t={t} />
    </div>
  )
}
