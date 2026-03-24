"use client"

import { useState } from "react"
import { Suspense } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { LanguageSwitcher } from "./ui/LanguageSwitcher"
import {
  Home,
  Briefcase,
  Music,
  GraduationCap,
  Rocket,
  Route,
  Menu,
  X,
  LogOut,
  Settings,
  ExternalLink,
} from "lucide-react"

const categories = [
  { name: "Dashboard", href: "/admin/dashboard", icon: Home, site: "/" as const },
  { name: "Hub", href: "/admin/dashboard/hub", icon: Home, site: "/" as const },
  { name: "Opus", href: "/admin/dashboard/opus", icon: Briefcase, site: "/opus" as const },
  { name: "Artist (113xA)", href: "/admin/dashboard/artist", icon: Music, site: "/artist" as const },
  { name: "Studies", href: "/admin/dashboard/studies", icon: GraduationCap, site: "/studies" as const },
  {
    name: "Venture Lab",
    href: "/admin/dashboard/venture-lab",
    icon: Rocket,
    site: "/venture-lab" as const,
  },
  { name: "Parcours", href: "/admin/dashboard/parcours", icon: Route, site: "/parcours" as const },
]

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname()

  return (
    <>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
      )}

      <motion.div
        className={`fixed md:static inset-y-0 left-0 w-64 bg-background border-r border-border/50 z-50 md:z-auto overflow-y-auto ${
          isOpen ? "block" : "hidden md:block"
        }`}
        initial={false}
        animate={{ x: isOpen ? 0 : -256 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-border/30">
            <h1 className="text-lg font-bold text-foreground">Admin CMS</h1>
            <p className="text-xs text-muted-foreground mt-1">Content Management</p>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {categories.map((category) => {
              const Icon = category.icon
              const isActive = pathname === category.href

              return (
                <div key={category.href} className="space-y-1">
                  <Link href={category.href}>
                    <motion.div
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                      }`}
                      whileHover={{ x: 4 }}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{category.name}</span>
                    </motion.div>
                  </Link>
                  <a
                    href={category.site}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 pl-11 pr-3 py-1 text-[11px] text-muted-foreground hover:text-primary transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    View live page
                  </a>
                </div>
              )
            })}
          </nav>

          <div className="p-4 border-t border-border/30 space-y-2">
            <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:bg-foreground/5 hover:text-foreground transition-colors">
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <button
              onClick={() => {
                document.cookie = "admin_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;"
                window.location.href = "/admin"
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-500/70 hover:bg-red-500/5 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 hover:bg-foreground/5 rounded-lg transition-colors"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <h1 className="text-lg font-semibold text-foreground">Admin Dashboard</h1>
            </div>

            <Suspense fallback={<div className="w-20 h-9 bg-foreground/5 rounded-lg animate-pulse" />}>
              <LanguageSwitcher />
            </Suspense>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
