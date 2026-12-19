'use client'

import { useEffect, useRef } from 'react'

/**
 * A line grid bent by the cursor like a potential field. Canvas 2D, drawn only
 * while on screen; reduced motion leaves it flat.
 */
export function WarpedGrid({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current
    const host = c?.parentElement
    const ctx = c?.getContext('2d')
    if (!c || !host || !ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let on = false
    let raf = 0
    let target = { x: -1e4, y: -1e4 }
    const pos = { x: -1e4, y: -1e4 }
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      c.width = host.clientWidth * d
      c.height = host.clientHeight * d
    }
    const draw = (t: number) => {
      raf = on && !reduced ? requestAnimationFrame(draw) : 0
      const d = c.width / host.clientWidth
      pos.x += (target.x * d - pos.x) * 0.08
      pos.y += (target.y * d - pos.y) * 0.08
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.strokeStyle = getComputedStyle(host).getPropertyValue('--line-strong') || '#444'
      ctx.lineWidth = 1
      const step = 48 * d
      const sig = 200 * d
      const k = reduced ? 0 : 0.5 + Math.sin(t / 1100) * 0.06
      const warp = (x: number, y: number): [number, number] => {
        const dx = x - pos.x
        const dy = y - pos.y
        const g = Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig)) * k
        return [x - dx * g, y - dy * g]
      }
      ctx.beginPath()
      for (let y = 0; y <= c.height; y += step)
        for (let x = 0; x <= c.width + 1; x += 12 * d) {
          const [px, py] = warp(x, y)
          if (x === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
      for (let x = 0; x <= c.width; x += step)
        for (let y = 0; y <= c.height + 1; y += 12 * d) {
          const [px, py] = warp(x, y)
          if (y === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
      ctx.stroke()
    }
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      target = { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const io = new IntersectionObserver(([entry]) => {
      on = entry.isIntersecting
      if (on && !raf) raf = requestAnimationFrame(draw)
    })
    const ro = new ResizeObserver(() => {
      size()
      if (!raf) draw(0)
    })
    size()
    draw(0)
    io.observe(host)
    ro.observe(host)
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
