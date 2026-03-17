"use client"

import { useEffect, useState } from "react"
import { AdminLogin } from "./ui/AdminLogin"
import { useRouter } from "next/navigation"

export default function AdminPage() {
  const [isAuthed, setIsAuthed] = useState(false)
  const [ready, setReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (typeof document === "undefined") return
    const cookieHeader = document.cookie || ""
    const cookiesArray = cookieHeader
      .split(";")
      .map((c) => c.trim())
      .filter(Boolean)

    const adminCookie = cookiesArray.find((c) => c.startsWith("admin_auth="))
    const token = adminCookie ? adminCookie.split("=", 2)[1] : undefined

    const authed = token === "1"
    setIsAuthed(authed)
    setReady(true)

    // Redirect to dashboard if authenticated
    if (authed) {
      router.push("/admin/dashboard")
      return
    }
  }, [router])

  if (!ready) {
    return null
  }

  return isAuthed ? null : <AdminLogin />
}


