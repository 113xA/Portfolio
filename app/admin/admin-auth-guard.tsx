"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

function isLoginPath(pathname: string) {
  return pathname === "/admin" || pathname === "/admin/"
}

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    if (isLoginPath(pathname)) {
      setAllowed(true)
      setReady(true)
      return
    }

    let cancelled = false
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean }) => {
        if (cancelled) return
        if (data.authenticated) {
          setAllowed(true)
        } else {
          router.replace("/admin")
          setAllowed(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          router.replace("/admin")
          setAllowed(false)
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [pathname, router])

  if (isLoginPath(pathname)) {
    return <>{children}</>
  }

  if (!ready) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    )
  }

  if (!allowed) {
    return null
  }

  return <>{children}</>
}
