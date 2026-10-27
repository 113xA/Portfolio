"use client"

import { useState, useEffect, useCallback } from "react"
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
  Database,
} from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import type { Category } from "@/lib/database"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  timestamp: number
  read: boolean
}

interface DatabaseStats {
  rowCount: number
  byCategory: Record<Category, { en: boolean; fr: boolean }>
  unreadMessages: number
}

const categories: { name: string; href: string; icon: typeof Home; publicPath: string }[] = [
  { name: "Hub", href: "/admin/dashboard/hub", icon: Home, publicPath: "/" },
  { name: "Frog Tech", href: "/admin/dashboard/opus", icon: Briefcase, publicPath: "/frog-tech" },
  { name: "Artist (Axiom)", href: "/admin/dashboard/artist", icon: Music, publicPath: "/artist" },
  { name: "Studies", href: "/admin/dashboard/studies", icon: GraduationCap, publicPath: "/studies" },
  {
    name: "Venture Lab",
    href: "/admin/dashboard/venture-lab",
    icon: Rocket,
    publicPath: "/venture-lab",
  },
  { name: "Parcours", href: "/admin/dashboard/parcours", icon: Route, publicPath: "/parcours" },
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
        Category editors
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {categories.map((cat, idx) => {
          const Icon = cat.icon
          return (
            <div key={cat.href} className="flex flex-col gap-2">
              <Link href={cat.href}>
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
              <a
                href={cat.publicPath}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Live page
              </a>
            </div>
          )
        })}
      </div>
    </motion.section>
  )
}

function MessagesSection({ t }: { t: (key: string) => string }) {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/messages", { credentials: "same-origin" })
      if (!res.ok) return
      const data = await res.json()
      const list = (data.messages ?? []) as ContactMessage[]
      setMessages(list.slice(0, 5))
      setUnreadCount(typeof data.unreadCount === "number" ? data.unreadCount : 0)
    } catch {
      setMessages([])
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleMarkAsRead = async (id: string, read: boolean) => {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ id, read }),
    })
    await refresh()
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "same-origin",
    })
    if (res.ok) {
      toast.success("Message deleted")
      setDeleteId(null)
      await refresh()
    } else {
      toast.error("Could not delete message")
    }
  }

  const handleMarkAllAsRead = async () => {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ markAllRead: true }),
    })
    toast.success("All messages marked as read")
    await refresh()
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="border border-border/50 rounded-xl p-6 bg-card/50"
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
          {t("admin.recentMessages")} {unreadCount > 0 && `(${unreadCount})`}
        </h2>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/messages"
            className="text-xs text-muted-foreground hover:text-primary font-medium"
          >
            View all
          </Link>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1"
            >
              <CheckCheck className="w-3 h-3" />
              Mark all read
            </button>
          )}
        </div>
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
                message.read ? "bg-background/30" : "bg-primary/5 border-primary/30"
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
                    type="button"
                    onClick={() => handleMarkAsRead(message.id, !message.read)}
                    className="p-1 rounded hover:bg-foreground/10 transition-colors"
                    title={message.read ? "Mark unread" : "Mark read"}
                  >
                    {message.read ? (
                      <MailOpen className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Mail className="w-4 h-4 text-primary" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(message.id)}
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

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={(e) => {
                e.preventDefault()
                const id = deleteId
                if (id) void handleDelete(id)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.section>
  )
}

export default function AdminDashboard() {
  const { t } = useLanguage()
  const [stats, setStats] = useState<DatabaseStats | null>(null)

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) return
        setStats({
          rowCount: data.rowCount ?? 0,
          byCategory: data.byCategory,
          unreadMessages: data.unreadMessages ?? 0,
        })
      })
      .catch(() => setStats(null))
  }, [])

  const filledSlots =
    stats?.byCategory != null
      ? Object.values(stats.byCategory).reduce(
          (acc, { en, fr }) => acc + (en ? 1 : 0) + (fr ? 1 : 0),
          0
        )
      : 0

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          {t("admin.dashboard")}
        </h1>
        <p className="text-muted-foreground">{t("admin.dashboardDesc")}</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard
          title="CMS rows (SQLite)"
          value={stats?.rowCount ?? "—"}
          icon={Database}
          color="bg-blue-500/10 text-blue-600"
        />
        <StatsCard
          title="Language slots filled"
          value={stats ? `${filledSlots} / 12` : "—"}
          icon={BarChart3}
          color="bg-purple-500/10 text-purple-600"
        />
        <StatsCard
          title="Unread messages"
          value={stats?.unreadMessages ?? "—"}
          icon={Mail}
          color="bg-amber-500/10 text-amber-600"
        />
      </div>

      <QuickLinksSection />

      <MessagesSection t={t} />
    </div>
  )
}
