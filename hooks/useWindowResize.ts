'use client'

import { useEffect, useState, useCallback, useRef } from 'react'

// Tailwind breakpoints in pixels
const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
}

type Breakpoint = keyof typeof BREAKPOINTS

export interface WindowSize {
  width: number
  height: number
  breakpoint: Breakpoint
  isResizing: boolean
}

/**
 * Hook to detect window resize events with debouncing and breakpoint tracking
 * Provides smooth animations on resize and detects breakpoint changes
 */
export function useWindowResize(debounceMs = 150) {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: 0,
    height: 0,
    // Mobile-first until hydrated (width 0 maps to sm in getBreakpoint)
    breakpoint: "sm",
    isResizing: false,
  })

  const [prevBreakpoint, setPrevBreakpoint] = useState<Breakpoint>("sm")
  const resizeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const getBreakpoint = useCallback((width: number): Breakpoint => {
    if (width <= 0) return "sm"
    if (width < BREAKPOINTS.sm) return "sm"
    if (width < BREAKPOINTS.md) return "sm"
    if (width < BREAKPOINTS.lg) return "md"
    if (width < BREAKPOINTS.xl) return "lg"
    if (width < BREAKPOINTS["2xl"]) return "xl"
    return "2xl"
  }, [])

  const handleResize = useCallback(() => {
    const width = window.innerWidth || 0
    const height = window.innerHeight || 0
    const breakpoint = getBreakpoint(width)

    // Set isResizing to true
    setWindowSize((prev) => ({
      width,
      height,
      breakpoint,
      isResizing: true,
    }))

    // Clear debounce timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }

    // Set debounce timeout to mark resize as done
    debounceTimeoutRef.current = setTimeout(() => {
      setWindowSize((prev) => ({
        ...prev,
        isResizing: false,
      }))

      // Trigger animation callback if breakpoint changed
      if (breakpoint !== prevBreakpoint) {
        setPrevBreakpoint(breakpoint)
        // Dispatch custom event for breakpoint change
        window.dispatchEvent(
          new CustomEvent('breakpointchange', {
            detail: { from: prevBreakpoint, to: breakpoint },
          })
        )
      }
    }, debounceMs)
  }, [debounceMs, getBreakpoint, prevBreakpoint])

  useEffect(() => {
    // Set initial size
    if (typeof window !== 'undefined') {
      const width = window.innerWidth || 0
      const height = window.innerHeight || 0
      const breakpoint = getBreakpoint(width)
      setWindowSize({
        width,
        height,
        breakpoint,
        isResizing: false,
      })
      setPrevBreakpoint(breakpoint)
    }

    window.addEventListener("resize", handleResize)
    window.visualViewport?.addEventListener("resize", handleResize)
    const onOrientation = () => {
      window.requestAnimationFrame(() => handleResize())
    }
    window.addEventListener("orientationchange", onOrientation)

    return () => {
      window.removeEventListener("resize", handleResize)
      window.visualViewport?.removeEventListener("resize", handleResize)
      window.removeEventListener("orientationchange", onOrientation)
      if (resizeTimeoutRef.current) clearTimeout(resizeTimeoutRef.current)
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current)
    }
  }, [handleResize, getBreakpoint])

  return windowSize
}

/**
 * Hook to listen for breakpoint changes
 * Useful for triggering animations when layout changes
 */
export function useBreakpointChange(
  callback: (from: Breakpoint, to: Breakpoint) => void
) {
  useEffect(() => {
    const handleBreakpointChange = (e: Event) => {
      const customEvent = e as CustomEvent<{
        from: Breakpoint
        to: Breakpoint
      }>
      callback(customEvent.detail.from, customEvent.detail.to)
    }

    window.addEventListener('breakpointchange', handleBreakpointChange)
    return () => {
      window.removeEventListener('breakpointchange', handleBreakpointChange)
    }
  }, [callback])
}
