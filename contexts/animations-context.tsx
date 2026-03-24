"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { MotionConfig } from "framer-motion"

type AnimationsContextValue = {
  animationsEnabled: boolean
  toggleAnimations: () => void
}

const AnimationsContext = createContext<AnimationsContextValue | null>(null)

export function AnimationsProvider({ children }: { children: ReactNode }) {
  const [animationsEnabled, setAnimationsEnabled] = useState(true)

  useEffect(() => {
    document.documentElement.dataset.animate = animationsEnabled ? "on" : "off"
  }, [animationsEnabled])

  const toggleAnimations = useCallback(() => {
    setAnimationsEnabled((v) => !v)
  }, [])

  return (
    <AnimationsContext.Provider
      value={{ animationsEnabled, toggleAnimations }}
    >
      <MotionConfig
        skipAnimations={!animationsEnabled}
        reducedMotion={animationsEnabled ? "user" : "always"}
      >
        {children}
      </MotionConfig>
    </AnimationsContext.Provider>
  )
}

export function useAnimations() {
  const ctx = useContext(AnimationsContext)
  if (ctx == null) {
    throw new Error("useAnimations must be used within AnimationsProvider")
  }
  return ctx
}

/** Safe for hooks used outside the provider (defaults to animations on). */
export function useAnimationsEnabled() {
  const ctx = useContext(AnimationsContext)
  return ctx?.animationsEnabled ?? true
}
