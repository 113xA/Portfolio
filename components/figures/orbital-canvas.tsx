"use client"

import { useEffect, useRef } from "react"
import { rng, sampleOrbital } from "@/lib/figures/math.mjs"

const ENTRANCE_MS = 1900
const PUSH_RADIUS = 0.3
const PUSH_STRENGTH = 0.055

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * The orbital's points, drawn from the equation. They start as a uniform cloud and settle
 * into the density, then lean away from the pointer. Drawing stops whenever nothing moves.
 */
export function OrbitalCanvas({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const touch = window.matchMedia("(hover: none)").matches
    const count = window.innerWidth < 768 ? 13000 : 30000
    const targets = sampleOrbital(count)
    const random = rng(3)
    // Starts as a round cloud, so the canvas's square edge never shows.
    const starts = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const radius = Math.sqrt(random()) * 0.92
      const angle = random() * Math.PI * 2
      starts[i * 2] = Math.cos(angle) * radius
      starts[i * 2 + 1] = Math.sin(angle) * radius
    }
    const delays = new Float32Array(count).map(() => random() * 0.35)

    let size = 0
    let scale = 1
    let frame = 0
    let visible = false
    let startedAt = reduced ? -Infinity : 0
    let pointerX = 0
    let pointerY = 0
    let push = 0
    let pushTarget = 0
    let ink = "#ecebe6"

    function readInk() {
      ink = getComputedStyle(canvas as HTMLCanvasElement).getPropertyValue("--ink").trim() || ink
    }

    function resize() {
      const rect = (canvas as HTMLCanvasElement).getBoundingClientRect()
      scale = Math.min(window.devicePixelRatio || 1, 2)
      size = rect.width
      ;(canvas as HTMLCanvasElement).width = rect.width * scale
      ;(canvas as HTMLCanvasElement).height = rect.width * scale
    }

    function draw(now: number) {
      frame = 0
      if (!visible) return
      if (startedAt === 0) startedAt = now
      const elapsed = (now - startedAt) / ENTRANCE_MS
      const c = context as CanvasRenderingContext2D
      c.setTransform(scale, 0, 0, scale, 0, 0)
      c.clearRect(0, 0, size, size)
      c.fillStyle = ink
      c.globalAlpha = 0.78
      push += (pushTarget - push) * 0.1
      const half = size / 2
      const dot = size > 500 ? 0.8 : 0.7
      for (let i = 0; i < count; i++) {
        const progress = elapsed >= 1.4 ? 1 : ease(Math.min(1, Math.max(0, (elapsed - delays[i]) / 0.65)))
        let x = starts[i * 2] + (targets[i * 2] - starts[i * 2]) * progress
        let y = starts[i * 2 + 1] + (targets[i * 2 + 1] - starts[i * 2 + 1]) * progress
        if (push > 0.002) {
          const dx = x - pointerX
          const dy = y - pointerY
          const distance = Math.hypot(dx, dy) || 1e-4
          if (distance < PUSH_RADIUS) {
            const force = ((PUSH_RADIUS - distance) / PUSH_RADIUS) * PUSH_STRENGTH * push
            x += (dx / distance) * force
            y += (dy / distance) * force
          }
        }
        c.fillRect(half + x * half, half + y * half, dot, dot)
      }
      const settling = elapsed < 1.4 || Math.abs(pushTarget - push) > 0.002
      if (settling) schedule()
    }

    function schedule() {
      if (!frame && visible) frame = requestAnimationFrame(draw)
    }

    function onPointer(event: PointerEvent) {
      const rect = (canvas as HTMLCanvasElement).getBoundingClientRect()
      pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1
      pushTarget = Math.abs(pointerX) < 1.2 && Math.abs(pointerY) < 1.2 ? 1 : 0
      schedule()
    }

    readInk()
    resize()
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    observer.observe(canvas)
    const resizer = new ResizeObserver(() => {
      resize()
      schedule()
    })
    resizer.observe(canvas)
    const themeWatcher = new MutationObserver(() => {
      // Colours change after the class flips, so read them on the next frame.
      requestAnimationFrame(() => {
        readInk()
        schedule()
      })
    })
    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] })
    if (!reduced && !touch) window.addEventListener("pointermove", onPointer, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizer.disconnect()
      themeWatcher.disconnect()
      window.removeEventListener("pointermove", onPointer)
    }
  }, [])

  return <canvas ref={ref} role="img" aria-label={label} className="orbital-canvas" />
}
