"use client"

import { useEffect, useMemo, useRef } from "react"
import { linePath, PACKET_PEAK, PACKET_PERIOD, wavePacket } from "@/lib/figures/math.mjs"

const W = 640
const H = 240
const BASE = 214

function paths(t: number) {
  const { density, real } = wavePacket(t, 320)
  const x = (i: number) => (i / 319) * W
  const scale = 170 / PACKET_PEAK
  const realScale = 170 / Math.sqrt(PACKET_PEAK)
  return {
    density: linePath(density, (v: number, i: number) => [x(i), BASE - Math.min(v * scale, 205)]),
    real: linePath(real, (v: number, i: number) => [x(i), BASE - 90 - v * realScale * 0.42]),
  }
}

/** Fig. 3. Moving the pointer across the box moves the moment shown. */
export function Packet({ alt, compact = false }: { alt: string; compact?: boolean }) {
  const initial = useMemo(() => paths(PACKET_PERIOD * 0.12), [])
  const root = useRef<SVGSVGElement>(null)
  const densityPath = useRef<SVGPathElement>(null)
  const realPath = useRef<SVGPathElement>(null)

  useEffect(() => {
    const svg = root.current
    if (!svg || compact) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    let next = 0
    const onMove = (event: PointerEvent) => {
      const rect = svg.getBoundingClientRect()
      next = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * PACKET_PERIOD
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const shown = paths(next)
        densityPath.current?.setAttribute("d", shown.density)
        realPath.current?.setAttribute("d", shown.real)
      })
    }
    svg.addEventListener("pointermove", onMove)
    return () => {
      svg.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(frame)
    }
  }, [compact])

  return (
    <svg ref={root} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt} className="plot plot-interactive">
      <path d={`M0.5 8V${BASE}H${W - 0.5}V8`} className="axis" />
      <path ref={realPath} d={initial.real} className="trace-thin" />
      <path ref={densityPath} d={initial.density} className="trace" />
    </svg>
  )
}
