"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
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
  RefreshCw,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import { useLanguage } from "@/contexts/language-context"
import { Checkbox } from "@/components/ui/checkbox"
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

type Filter = "all" | "unread" | "read"

export default function AdminMessagesPage() {
  const { t } = useLanguage()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [filter, setFilter] = useState<Filter>("all")
  const [expanded, setExpanded] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/messages", { credentials: "same-origin" })
      if (res.status === 401) {
        window.location.href = "/admin"
        return
      }
      if (!res.ok) return
      const data = await res.json()
      setMessages((data.messages ?? []) as ContactMessage[])
    } catch {
      setMessages([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const filtered = useMemo(() => {
    if (filter === "unread") return messages.filter((m) => !m.read)
    if (filter === "read") return messages.filter((m) => m.read)
    return messages
  }, [messages, filter])

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAllFiltered = () => {
    const ids = filtered.map((m) => m.id)
    setSelected(new Set(ids))
  }

  const clearSelection = () => setSelected(new Set())

  const handleMarkAsRead = async (id: string, read: boolean) => {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ id, read }),
    })
    await refresh()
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

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "same-origin",
    })
    if (res.ok) {
      toast.success("Message deleted")
      setDeleteId(null)
      setSelected((s) => {
        const n = new Set(s)
        n.delete(id)
        return n
      })
      await refresh()
    } else {
      toast.error("Could not delete message")
    }
  }

  const handleBulkDelete = async () => {
    let ok = 0
    for (const id of selected) {
      const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      })
      if (res.ok) ok++
    }
    toast.success(`Deleted ${ok} message(s)`)
    setBulkDeleteOpen(false)
    clearSelection()
    await refresh()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-muted-foreground text-sm">
        Loading messages…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("admin.recentMessages")}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {messages.length} total · {messages.filter((m) => !m.read).length} unread
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refresh()}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border/50 text-sm hover:bg-foreground/5"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          {messages.some((m) => !m.read) && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-primary/30 text-sm text-primary hover:bg-primary/5"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "unread", "read"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-foreground/5 text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
        <button
          type="button"
          onClick={selectAllFiltered}
          className="ml-auto text-xs text-muted-foreground hover:text-foreground"
        >
          Select visible
        </button>
        {selected.size > 0 && (
          <>
            <span className="text-xs text-muted-foreground">{selected.size} selected</span>
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              className="text-xs text-red-500 hover:text-red-400"
            >
              Delete selected
            </button>
            <button type="button" onClick={clearSelection} className="text-xs text-muted-foreground">
              Clear
            </button>
          </>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-16 border border-border/50 rounded-xl">
          {t("admin.noMessages")}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((message) => (
            <motion.div
              key={message.id}
              layout
              className={`rounded-xl border border-border/30 overflow-hidden ${
                message.read ? "bg-background/30" : "bg-primary/5 border-primary/20"
              }`}
            >
              <div className="flex items-start gap-3 p-4">
                <Checkbox
                  checked={selected.has(message.id)}
                  onCheckedChange={() => toggleSelect(message.id)}
                  className="mt-1"
                />
                <button
                  type="button"
                  className="flex-1 text-left min-w-0"
                  onClick={() =>
                    setExpanded((e) => (e === message.id ? null : message.id))
                  }
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <User className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="font-medium text-foreground">{message.name}</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(message.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <AtSign className="w-3 h-3 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground truncate">
                      {message.email}
                    </span>
                  </div>
                  <p
                    className={`text-sm text-muted-foreground mt-2 ${
                      expanded === message.id ? "" : "line-clamp-2"
                    }`}
                  >
                    {message.message}
                  </p>
                </button>
                <div className="flex flex-col gap-2 shrink-0">
                  <a
                    href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: Message from ${message.name}`)}`}
                    className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-xs border border-border/50 hover:bg-foreground/5"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(message.id, !message.read)}
                    className="p-2 rounded-lg hover:bg-foreground/10"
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
                    className="p-2 rounded-lg hover:bg-red-500/10"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500/60" />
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

      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selected.size} message(s)?</AlertDialogTitle>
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
                void handleBulkDelete()
              }}
            >
              Delete all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
