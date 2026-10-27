"use client"

import { FormEvent, useState } from "react"
import { useLanguage } from "@/contexts/language-context"

export function AdminLogin() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { t } = useLanguage()

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const password = (formData.get("password") as string | null) ?? ""

    setError(null)
    setLoading(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : t("admin.incorrectPassword")
        )
        return
      }
      window.location.href = "/admin/dashboard"
    } catch {
      setError(t("admin.incorrectPassword"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md p-6 shadow-lg">
        <h1 className="text-xl font-medium text-foreground mb-2">{t("admin.loginTitle")}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {t("admin.loginDescBefore")}
          <code className="text-xs mx-1">password</code>
          {t("admin.loginDescAfter")}
        </p>

        {error && (
          <p className="mb-4 text-xs text-red-500">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm text-foreground">
              {t("admin.passwordLabel")}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              disabled={loading}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40 disabled:opacity-50"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-foreground text-background text-sm font-medium py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "…" : t("admin.signIn")}
          </button>
        </form>
      </div>
    </main>
  )
}
