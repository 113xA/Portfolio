"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { useLanguage } from "@/contexts/language-context"
import { Database, Globe, KeyRound, Sparkles } from "lucide-react"

interface Info {
  siteUrl: string
  adminConfigPath: string
  portfolioDbPath: string
}

export default function AdminSettingsPage() {
  const { t } = useLanguage()
  const [info, setInfo] = useState<Info | null>(null)
  const [deepL, setDeepL] = useState<boolean | null>(null)
  const [stats, setStats] = useState<{
    rowCount?: number
    unreadMessages?: number
  } | null>(null)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [savingPw, setSavingPw] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/info", { credentials: "same-origin" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/admin/translate", { credentials: "same-origin" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/admin/stats", { credentials: "same-origin" }).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([i, tr, st]) => {
        if (i) setInfo(i as Info)
        if (tr) setDeepL(Boolean(tr.deepLConfigured))
        if (st) setStats({ rowCount: st.rowCount, unreadMessages: st.unreadMessages })
      })
      .catch(() => {})
  }, [])

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match")
      return
    }
    setSavingPw(true)
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Failed to update")
        return
      }
      toast.success("Password updated. Sign in again on other devices.")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } finally {
      setSavingPw(false)
    }
  }

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {t("admin.dashboardDesc")}
        </p>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border/50 p-6 bg-card/50 space-y-4"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4" />
          Site
        </h2>
        <div className="text-sm space-y-1">
          <p className="text-muted-foreground">Public URL (NEXT_PUBLIC_SITE_URL)</p>
          <code className="block text-xs bg-foreground/5 px-3 py-2 rounded-lg break-all">
            {info?.siteUrl ?? "—"}
          </code>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-xl border border-border/50 p-6 bg-card/50 space-y-4"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
          <Database className="w-4 h-4" />
          Database
        </h2>
        <ul className="text-xs text-muted-foreground space-y-2 font-mono break-all">
          <li>
            <span className="text-foreground/70">Portfolio DB:</span>{" "}
            {info?.portfolioDbPath ?? "—"}
          </li>
          <li>
            <span className="text-foreground/70">Admin config:</span>{" "}
            {info?.adminConfigPath ?? "—"}
          </li>
          <li>
            <span className="text-foreground/70">CMS rows:</span>{" "}
            {stats?.rowCount ?? "—"}
          </li>
          <li>
            <span className="text-foreground/70">Unread messages:</span>{" "}
            {stats?.unreadMessages ?? "—"}
          </li>
        </ul>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-border/50 p-6 bg-card/50 space-y-4"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          DeepL translation
        </h2>
        <p className="text-sm text-muted-foreground">
          {deepL === null
            ? "Loading…"
            : deepL
              ? "API key configured — sync to the other language works from category editors."
              : "Set DEEPL_API_KEY in your environment to enable translation sync."}
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-xl border border-border/50 p-6 bg-card/50 space-y-4"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
          <KeyRound className="w-4 h-4" />
          Change password
        </h2>
        <p className="text-xs text-muted-foreground">
          Stores a hash in <code className="text-[10px]">data/admin-config.json</code>{" "}
          (overrides ADMIN_PASSWORD / ADMIN_PASSWORD_HASH when present).
        </p>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-foreground">Current password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-foreground">New password (min 8 characters)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-foreground">Confirm new password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {savingPw ? "Saving…" : "Update password"}
          </button>
        </form>
      </motion.section>
    </div>
  )
}
