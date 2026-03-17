"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

type Theme = "dark" | "light"
type RouteTheme = "hub" | "opus" | "artist" | "studies" | "venturelab"

interface ThemeContextType {
  theme: Theme
  routeTheme: RouteTheme
  setTheme: (theme: Theme) => void
  setRouteTheme: (theme: RouteTheme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark")
  const [routeTheme, setRouteThemeState] = useState<RouteTheme>("hub")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem("portfolio-theme") as Theme
    if (savedTheme) {
      setThemeState(savedTheme)
    }
  }, [])

  useEffect(() => {
    if (!mounted) return
    
    const root = document.documentElement
    root.classList.remove("dark", "light")
    root.classList.add(theme)
    root.setAttribute("data-theme", routeTheme)
    localStorage.setItem("portfolio-theme", theme)
  }, [theme, routeTheme, mounted])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  const setRouteTheme = (newRouteTheme: RouteTheme) => {
    setRouteThemeState(newRouteTheme)
  }

  const toggleTheme = () => {
    setThemeState(prev => prev === "dark" ? "light" : "dark")
  }

  const contextValue: ThemeContextType = {
    theme,
    routeTheme,
    setTheme,
    setRouteTheme,
    toggleTheme,
  }

  if (!mounted) {
    return (
      <ThemeContext.Provider value={contextValue}>
        {children}
      </ThemeContext.Provider>
    )
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
