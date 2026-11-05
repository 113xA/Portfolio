"use client"

import { useState, type FormEvent } from "react"

export function LoginForm({ askForCode }: { askForCode: boolean }) {
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    const form = new FormData(event.currentTarget)
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: form.get("password"), code: form.get("code") ?? undefined }),
    }).catch(() => null)
    if (response?.ok) {
      window.location.assign("/admin")
      return
    }
    const data = await response?.json().catch(() => null)
    setError(data?.error ?? "Couldn't reach the server.")
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm">
        Password
        <input name="password" type="password" required autoFocus autoComplete="current-password" className="admin-input mt-1" />
      </label>
      {askForCode && (
        <label className="block text-sm">
          Code from your authenticator app
          <input name="code" inputMode="numeric" autoComplete="one-time-code" required className="admin-input mt-1" />
        </label>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={busy} className="admin-button admin-button-primary w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  )
}
