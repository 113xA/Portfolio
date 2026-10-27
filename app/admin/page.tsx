"use client"

import { useEffect, useState } from "react"
import { AdminLogin } from "./ui/AdminLogin"
import { useRouter } from "next/navigation"

export default function AdminPage() {
  const [ready, setReady] = useState(false)
  const [showLogin, setShowLogin] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean }) => {
        if (cancelled) return
        if (data.authenticated) {
          router.replace("/admin/dashboard")
          setShowLogin(false)
        } else {
          setShowLogin(true)
        }
      })
      .catch(() => {
        if (!cancelled) setShowLogin(true)
      })
      .finally(() => {
        if (!cancelled) setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [router])

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    )
  }

  return showLogin ? <AdminLogin /> : null
}
