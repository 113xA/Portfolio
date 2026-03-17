'use client'

import { useCallback, useMemo } from 'react'
import { useWindowResize } from './useWindowResize'
import { useReducedMotion } from './useReducedMotion'

export type AnimationLevel = 'lite' | 'normal' | 'full'

export interface AnimationConfig {
  level: AnimationLevel
  particleCount: number
  enableMouseTracking: boolean
  enable3D: boolean
  overlayOpacity: number
  particleOpacity: number
  durationMultiplier: number
}

/**
 * Detect if device is likely low-end based on connection speed
 * Returns true if on 4g or slower
 */
function isLikelyLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false

  // Check Network Information API
  const connection = (navigator as any).connection
  if (connection) {
    const effectiveType = connection.effectiveType
    // '4g' is fastest in the API
    return effectiveType !== '4g'
  }

  return false
}

/**
 * Hook to get responsive animation configuration based on:
 * - Current breakpoint (sm, md, lg, xl, 2xl)
 * - User's prefers-reduced-motion setting
 * - Estimated device capability
 */
export function useResponsiveAnimation(): AnimationConfig {
  const windowSize = useWindowResize()
  const { prefersReducedMotion, durationMultiplier } = useReducedMotion()

  const isLowEndDevice = isLikelyLowEndDevice()

  const config = useMemo(() => {
    const { breakpoint } = windowSize

    // Start with base config
    let level: AnimationLevel = 'full'
    let particleCount = 20
    let enableMouseTracking = true
    let enable3D = true
    let overlayOpacity = 0.08
    let particleOpacity = 0.4

    // Adjust based on breakpoint
    if (breakpoint === 'sm') {
      // Mobile: lite animations
      level = 'lite'
      particleCount = 0
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0.01
      particleOpacity = 0
    } else if (breakpoint === 'md') {
      // Tablet: normal animations with some reduction
      level = 'normal'
      particleCount = 6
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0.03
      particleOpacity = 0.2
    } else if (breakpoint === 'lg') {
      // Laptop: full animations
      level = 'full'
      particleCount = 12
      enableMouseTracking = true
      enable3D = true
      overlayOpacity = 0.06
      particleOpacity = 0.35
    } else {
      // Desktop: full animations
      level = 'full'
      particleCount = 20
      enableMouseTracking = true
      enable3D = true
      overlayOpacity = 0.08
      particleOpacity = 0.4
    }

    // Further reduce if low-end device detected
    if (isLowEndDevice) {
      particleCount = Math.max(0, particleCount - 5)
      level = level === 'full' ? 'normal' : level === 'normal' ? 'lite' : 'lite'
      overlayOpacity = overlayOpacity * 0.5
    }

    // Further reduce if prefers-reduced-motion
    if (prefersReducedMotion) {
      level = 'lite'
      particleCount = 0
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0
      particleOpacity = 0
    }

    return {
      level,
      particleCount,
      enableMouseTracking,
      enable3D,
      overlayOpacity,
      particleOpacity,
      durationMultiplier,
    }
  }, [windowSize, prefersReducedMotion, isLowEndDevice, durationMultiplier])

  return config
}

/**
 * Hook to get animation duration with appropriate multiplier
 */
export function useAnimationDuration(
  baseDuration: number
): number {
  const { durationMultiplier } = useResponsiveAnimation()
  return baseDuration * durationMultiplier
}
