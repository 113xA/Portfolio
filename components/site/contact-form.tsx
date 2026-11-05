"use client"

import { useState, type FormEvent } from "react"
import type { UiContent } from "@/content/types"

type Status = "idle" | "sending" | "sent" | "error" | "limited"

export function ContactForm({ ui }: { ui: UiContent }) {
  const [status, setStatus] = useState<Status>("idle")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    setStatus("sending")
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    }).catch(() => null)
    if (response?.ok) {
      element.reset()
      setStatus("sent")
    } else {
      setStatus(response?.status === 429 ? "limited" : "error")
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          <span>{ui.formName}</span>
          <input name="name" required maxLength={200} autoComplete="name" />
        </label>
        <label className="field">
          <span>{ui.formEmail}</span>
          <input name="email" type="email" required maxLength={320} autoComplete="email" />
        </label>
      </div>
      <label className="field">
        <span>{ui.formMessage}</span>
        <textarea name="message" required maxLength={20000} rows={5} />
      </label>
      {/* Hidden from people; bots that fill it in are ignored by the server. */}
      <div aria-hidden className="absolute left-[-9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-wrap items-baseline gap-4">
        <button type="submit" disabled={status === "sending"} className="button">
          {status === "sending" ? ui.formSending : ui.formSend}
        </button>
        <p role="status" className="text-sm text-muted-foreground">
          {status === "sent" && ui.formSent}
          {status === "error" && ui.formError}
          {status === "limited" && ui.formLimited}
        </p>
      </div>
    </form>
  )
}
