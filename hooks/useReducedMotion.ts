'use client'

import { useEffect, useState } from 'react'

/**
 * Hook to detect if user has specified prefers-reduced-motion
 * Returns a boolean and optionally reduces animation durations
 */
export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    // Check initial preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    // Listen for changes
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return {
    prefersReducedMotion,
    // Duration multiplier: 0.2x when reduced motion is enabled
    durationMultiplier: prefersReducedMotion ? 0.2 : 1,
    // Helper to get animation duration
    getAnimationDuration: (baseDuration: number) =>
      baseDuration * (prefersReducedMotion ? 0.2 : 1),
  }
}
