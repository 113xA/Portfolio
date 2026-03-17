"use client"

import { FormEvent, useState } from "react"
import { hubContent } from "@/content/hub"
import { parcoursContent } from "@/content/parcours"

export function AdminDashboard() {
  const [heroTagline, setHeroTagline] = useState(hubContent.heroTagline)
  const [heroSubtitle, setHeroSubtitle] = useState(hubContent.heroSubtitle)
  const [hubSectionTitle, setHubSectionTitle] = useState(hubContent.hubSectionTitle)
  const [hubSectionBody, setHubSectionBody] = useState(hubContent.hubSectionBody)
  const [parcoursIntroTitle, setParcoursIntroTitle] = useState(parcoursContent.introTitle)
  const [parcoursIntroBody, setParcoursIntroBody] = useState(parcoursContent.introBody)

  const handlePreviewSave = () => {
    const payload = {
      hub: {
        heroTagline,
        heroSubtitle,
        hubSectionTitle,
        hubSectionBody,
      },
      parcours: {
        introTitle: parcoursIntroTitle,
        introBody: parcoursIntroBody,
      },
    }

    if (typeof window !== "undefined") {
      window.localStorage.setItem("portfolio-admin-overrides", JSON.stringify(payload))
    }
  }

  return (
    <main className="min-h-screen bg-background pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium text-foreground">Admin dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Edit key texts and section copy. Changes are stored locally in this browser for now.
            </p>
          </div>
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
            Log out
          </button>
        </header>

        <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
            Hub · Hero
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                Tagline
              </label>
              <input
                value={heroTagline}
                onChange={(e) => setHeroTagline(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                Subtitle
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

        <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
            Hub · Router section
          </h2>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                Title
              </label>
              <input
                value={hubSectionTitle}
                onChange={(e) => setHubSectionTitle(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                Body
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

        <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
            Parcours · Intro
          </h2>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                Title
              </label>
              <input
                value={parcoursIntroTitle}
                onChange={(e) => setParcoursIntroTitle(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/40"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                Body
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

        <section className="space-y-4 border border-border/60 rounded-2xl p-6 bg-card/50">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-[0.2em]">
            Admin · Password
          </h2>
          <p className="text-xs text-muted-foreground mb-2">
            Default password is <code>password</code>. You can override it here for this browser (stored in{" "}
            <code>localStorage</code>).
          </p>
          <form
            className="space-y-3 max-w-sm"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              const newPassword = formData.get("newPassword")
              if (typeof newPassword === "string" && newPassword.length >= 4 && typeof window !== "undefined") {
                window.localStorage.setItem("admin_pw", newPassword)
                alert("Admin password updated for this browser.")
                e.currentTarget.reset()
              }
            }}
          >
            <div className="space-y-2">
              <label className="block text-xs text-muted-foreground uppercase tracking-[0.2em]">
                New password (min 4 characters)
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
              Change password
            </button>
          </form>
        </section>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handlePreviewSave}
            className="rounded-full bg-foreground text-background text-sm font-medium px-6 py-2.5 hover:opacity-90 transition-opacity"
          >
            Save locally
          </button>
        </div>
      </div>
    </main>
  )
}

