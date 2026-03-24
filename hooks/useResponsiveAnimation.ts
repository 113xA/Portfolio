"use client"

import { useMemo } from "react"
import { useAnimationsEnabled } from "@/contexts/animations-context"
import { useWindowResize } from "./useWindowResize"
import { useReducedMotion } from "./useReducedMotion"
import { usePointerCoarse, useSaveData } from "./useMediaFeatures"

interface NetworkInformationLike {
  effectiveType?: string
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike
}

export type AnimationLevel = "lite" | "normal" | "full"

export interface AnimationConfig {
  level: AnimationLevel
  particleCount: number
  enableMouseTracking: boolean
  enable3D: boolean
  overlayOpacity: number
  particleOpacity: number
  /** Combined multiplier (reduced-motion, viewport, touch, save-data). */
  durationMultiplier: number
  prefersReducedMotion: boolean
  /** Touch-primary or narrow viewport — snappier motion is applied. */
  touchOptimized: boolean
}

/**
 * Detect if device is likely low-end based on connection speed
 * Returns true if on 4g or slower
 */
function isLikelyLowEndDevice(): boolean {
  if (typeof navigator === "undefined") return false
  const connection = (navigator as NavigatorWithConnection).connection
  if (connection?.effectiveType) {
    return connection.effectiveType !== "4g"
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
  const siteAnimationsOn = useAnimationsEnabled()
  const windowSize = useWindowResize()
  const { prefersReducedMotion, durationMultiplier: reducedMotionMultiplier } =
    useReducedMotion()
  const pointerCoarse = usePointerCoarse()
  const saveData = useSaveData()

  const isLowEndDevice = isLikelyLowEndDevice()

  const config = useMemo(() => {
    const { breakpoint, width } = windowSize
    const touchOptimized =
      pointerCoarse || breakpoint === "sm" || (breakpoint === "md" && width < 900)

    // Start with base config
    let level: AnimationLevel = "full"
    let particleCount = 20
    let enableMouseTracking = true
    let enable3D = true
    let overlayOpacity = 0.08
    let particleOpacity = 0.4

    // Adjust based on breakpoint
    if (breakpoint === "sm") {
      level = "lite"
      particleCount = 0
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0.01
      particleOpacity = 0
    } else if (breakpoint === "md") {
      level = "normal"
      particleCount = 6
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0.03
      particleOpacity = 0.2
    } else if (breakpoint === "lg") {
      level = "full"
      particleCount = 12
      enableMouseTracking = true
      enable3D = true
      overlayOpacity = 0.06
      particleOpacity = 0.35
    } else {
      // Desktop: full animations
      level = "full"
      particleCount = 20
      enableMouseTracking = true
      enable3D = true
      overlayOpacity = 0.08
      particleOpacity = 0.4
    }

    // Further reduce if low-end device detected
    if (isLowEndDevice) {
      particleCount = Math.max(0, particleCount - 5)
      level = level === "full" ? "normal" : level === "normal" ? "lite" : "lite"
      overlayOpacity = overlayOpacity * 0.5
    }

    // Further reduce if prefers-reduced-motion
    if (prefersReducedMotion) {
      level = "lite"
      particleCount = 0
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0
      particleOpacity = 0
    }

    if (saveData && !prefersReducedMotion) {
      particleCount = Math.max(0, particleCount - 4)
      overlayOpacity = overlayOpacity * 0.4
      level = level === "full" ? "normal" : level
    }

    let durationMultiplier = reducedMotionMultiplier
    if (!prefersReducedMotion) {
      if (breakpoint === "sm") durationMultiplier *= 0.86
      else if (breakpoint === "md") durationMultiplier *= 0.92
      if (pointerCoarse) durationMultiplier *= 0.9
      if (saveData) durationMultiplier *= 0.88
    }

    if (!siteAnimationsOn) {
      level = "lite"
      particleCount = 0
      enableMouseTracking = false
      enable3D = false
      overlayOpacity = 0
      particleOpacity = 0
      durationMultiplier = 0
    }

    return {
      level,
      particleCount,
      enableMouseTracking,
      enable3D,
      overlayOpacity,
      particleOpacity,
      durationMultiplier,
      prefersReducedMotion,
      touchOptimized,
    }
  }, [
    windowSize,
    prefersReducedMotion,
    isLowEndDevice,
    reducedMotionMultiplier,
    pointerCoarse,
    saveData,
    siteAnimationsOn,
  ])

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
