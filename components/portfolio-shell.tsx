"use client"

import { usePathname } from "next/navigation"
import Navigation from "./navigation"
import { Footer } from "./footer"

export function PortfolioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith("/admin")

  return (
    <>
      {!isAdmin && <Navigation />}
      <main className={isAdmin ? undefined : "min-h-[100svh] min-h-dvh"}>
        {children}
      </main>
      {!isAdmin && <Footer />}
    </>
  )
}
