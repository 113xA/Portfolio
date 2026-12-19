'use client'

import { useEffect, useRef, useState } from 'react'
import type { Hero as HeroApi } from './engine'
import styles from './hero.module.css'

type Props = { name: string; scrollLabel: string; hint: string }

/**
 * Sticky hero. The text paints first; the WebGL engine loads once the
 * browser is idle, so it never delays the largest paint.
 */
export function Hero({ name, scrollLabel, hint }: Props) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const api = useRef<HeroApi | null>(null)
  const [label, setLabel] = useState('')
  const [live, setLive] = useState(false)

  useEffect(() => {
    let cancelled = false
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = async () => {
      const { createHero } = await import('./engine')
      await document.fonts?.load('500 100px "Host Grotesk Variable"').catch(() => undefined)
      await document.fonts?.load('700 100px "Host Grotesk Variable"').catch(() => undefined)
      if (cancelled || !canvas.current) return
      try {
        api.current = createHero({
          canvas: canvas.current,
          font: '"Host Grotesk Variable", sans-serif',
          reducedMotion: reduced,
          onOrbital: setLabel,
        })
      } catch {
        api.current = null
      }
      if (!api.current) return
      api.current.setInk(document.documentElement.dataset.theme !== 'light')
      setLive(true)
      onScroll()
    }
    const onScroll = () => {
      const el = section.current
      if (!el || !api.current) return
      const span = el.offsetHeight - innerHeight
      api.current.setProgress(span > 0 ? -el.getBoundingClientRect().top / span : 0)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      api.current?.setPointer((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
    }
    const onTheme = () => api.current?.setInk(document.documentElement.dataset.theme !== 'light')
    const io = new IntersectionObserver(([entry]) => api.current?.setVisible(entry.isIntersecting))
    if (section.current) io.observe(section.current)
    const hasIdle = typeof requestIdleCallback === 'function'
    const idle = hasIdle ? requestIdleCallback(() => void start(), { timeout: 1200 }) : setTimeout(() => void start(), 300)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('themechange', onTheme)
    return () => {
      cancelled = true
      if (hasIdle) cancelIdleCallback(idle as number)
      else clearTimeout(idle)
      io.disconnect()
      removeEventListener('scroll', onScroll)
      removeEventListener('pointermove', onMove)
      removeEventListener('themechange', onTheme)
      api.current?.destroy()
    }
  }, [])

  return (
    <section ref={section} className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} data-live={live} aria-hidden="true" onClick={() => api.current?.jump()} />
        <h1 id="hero-title" className={styles.title} data-live={live}>
          {name}
        </h1>
        <div className={styles.foot} aria-hidden="true">
          <span>{scrollLabel} ↓</span>
          {live && (
            <span>
              {label} · {hint}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
