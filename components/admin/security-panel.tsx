"use client"

import { useState, type FormEvent } from "react"
import { adminFetch } from "./api"

type Session = { created_at: number; last_seen_at: number; user_agent: string; ip: string; current: boolean }
type AuditEntry = { id: number; at: number; action: string; detail: string; ip: string }

const when = (time: number) => new Date(time).toLocaleString()

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-6">
      <h2 className="mb-3 font-medium">{title}</h2>
      {children}
    </section>
  )
}

function PasswordForm() {
  const [notice, setNotice] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    if (form.get("next") !== form.get("repeat")) {
      setNotice("The new passwords don't match.")
      return
    }
    const result = await adminFetch("/api/admin/security/password", {
      method: "POST",
      json: { current: form.get("current"), next: form.get("next") },
    })
    setNotice(result.ok ? "Password changed. Other devices were signed out." : result.error)
    if (result.ok) element.reset()
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-3 text-sm">
      <label className="block">
        Current password
        <input name="current" type="password" required autoComplete="current-password" className="admin-input mt-1" />
      </label>
      <label className="block">
        New password (at least 12 characters)
        <input name="next" type="password" required minLength={12} autoComplete="new-password" className="admin-input mt-1" />
      </label>
      <label className="block">
        Repeat new password
        <input name="repeat" type="password" required minLength={12} autoComplete="new-password" className="admin-input mt-1" />
      </label>
      <button type="submit" className="admin-button">Change password</button>
      {notice && <p role="status">{notice}</p>}
    </form>
  )
}

function TotpSection({ totpOn }: { totpOn: boolean }) {
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null)
  const [notice, setNotice] = useState("")
  const url = "/api/admin/security/totp"

  async function start() {
    const result = await adminFetch(url, { method: "POST", json: { action: "start" } })
    if (result.ok) setSetup(result.data as { secret: string; uri: string })
    else setNotice(result.error)
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = new FormData(event.currentTarget).get("code")
    const result = await adminFetch(url, { method: "POST", json: { action: "confirm", secret: setup?.secret, code } })
    if (result.ok) window.location.reload()
    else setNotice(result.error)
  }

  async function disable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = new FormData(event.currentTarget).get("password")
    const result = await adminFetch(url, { method: "POST", json: { action: "disable", password } })
    if (result.ok) window.location.reload()
    else setNotice(result.error)
  }

  return (
    <div className="max-w-xl space-y-3 text-sm">
      {totpOn ? (
        <form onSubmit={disable} className="max-w-sm space-y-3">
          <p>Two-step login is on.</p>
          <label className="block">
            Password, to turn it off
            <input name="password" type="password" required autoComplete="current-password" className="admin-input mt-1" />
          </label>
          <button type="submit" className="admin-button">Turn off</button>
        </form>
      ) : setup ? (
        <form onSubmit={confirm} className="space-y-3">
          <p>Add this key to your authenticator app, then enter the code it shows.</p>
          <pre className="overflow-x-auto rounded border border-border bg-card p-3 text-xs">{setup.secret}</pre>
          <p className="break-all text-xs text-muted-foreground">{setup.uri}</p>
          <label className="block max-w-xs">
            Code
            <input name="code" inputMode="numeric" required autoComplete="one-time-code" className="admin-input mt-1" />
          </label>
          <button type="submit" className="admin-button">Turn on</button>
        </form>
      ) : (
        <>
          <p>Asks for a code from an authenticator app when you log in.</p>
          <button type="button" className="admin-button" onClick={start}>Set up</button>
        </>
      )}
      {notice && <p role="alert">{notice}</p>}
    </div>
  )
}

function TransferSection() {
  const [notice, setNotice] = useState("")

  async function importFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    let payload: unknown
    try {
      payload = JSON.parse(await file.text())
    } catch {
      setNotice("That file isn't valid JSON.")
      return
    }
    const result = await adminFetch("/api/admin/transfer", { method: "POST", json: payload })
    setNotice(result.ok ? `Imported ${result.data.count} sections as drafts. Review and publish each one.` : result.error)
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {/* A file download from a route handler, so not a client-side link. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="admin-button" href="/api/admin/transfer">Export content</a>
      <label className="admin-button cursor-pointer">
        Import content
        <input type="file" accept="application/json" className="sr-only" onChange={importFile} />
      </label>
      {notice && <p role="status" className="w-full">{notice}</p>}
    </div>
  )
}

export function SecurityPanel({
  totpOn,
  sessions,
  audit,
}: {
  totpOn: boolean
  sessions: Session[]
  audit: AuditEntry[]
}) {
  async function logoutEverywhere() {
    if (!window.confirm("Log out on every device, including this one?")) return
    await adminFetch("/api/admin/security/sessions", { method: "DELETE" })
    window.location.assign("/admin/login")
  }

  return (
    <div>
      <Section title="Password"><PasswordForm /></Section>
      <Section title="Two-step login"><TotpSection totpOn={totpOn} /></Section>
      <Section title="Signed-in devices">
        <ul className="space-y-2 text-sm">
          {sessions.map((session) => (
            <li key={session.created_at}>
              {session.current && <strong>This device · </strong>}
              {session.ip} · last active {when(session.last_seen_at)}
              <span className="block truncate text-xs text-muted-foreground">{session.user_agent}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="admin-button mt-3" onClick={logoutEverywhere}>
          Log out everywhere
        </button>
      </Section>
      <Section title="Backup"><TransferSection /></Section>
      <Section title="Recent activity">
        <ul className="space-y-1 text-xs">
          {audit.map((entry) => (
            <li key={entry.id} className="flex flex-wrap gap-x-3">
              <time className="text-muted-foreground">{when(entry.at)}</time>
              <span>{entry.action}</span>
              {entry.detail && <span>{entry.detail}</span>}
              {entry.ip && <span className="text-muted-foreground">{entry.ip}</span>}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
