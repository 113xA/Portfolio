"use client"

import { useEffect, useState } from "react"
import { AdminLogin } from "./ui/AdminLogin"
import { AdminDashboard } from "./ui/AdminDashboard"

export default function AdminPage() {
  const [isAuthed, setIsAuthed] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (typeof document === "undefined") return
    const cookieHeader = document.cookie || ""
    const cookiesArray = cookieHeader
      .split(";")
      .map((c) => c.trim())
      .filter(Boolean)

    const adminCookie = cookiesArray.find((c) => c.startsWith("admin_auth="))
    const token = adminCookie ? adminCookie.split("=", 2)[1] : undefined

    setIsAuthed(token === "1")
    setReady(true)
  }, [])

  if (!ready) {
    return null
  }

  return isAuthed ? <AdminDashboard /> : <AdminLogin />
}

