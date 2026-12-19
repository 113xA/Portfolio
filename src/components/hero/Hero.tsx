'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Scramble } from '../Scramble'
import type { Hero as HeroApi } from './engine'
import styles from './hero.module.css'

export type Door = { href: string; n: string; title: string; sub: string; world: 'ingenieur' | 'axiom' }

type Props = { name: string; hint: string; doors: Door[] }

/**
 * The front door: one screen, two ways in. The particle cloud stays an orbital
 * while Ingénieur is pointed at and turns into ΛXIØM for Axiom. The links paint
 * first; the WebGL engine loads once the browser is idle.
 */
export function Hero({ name, hint, doors }: Props) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const api = useRef<HeroApi | null>(null)
  const [label, setLabel] = useState('')
  const [live, setLive] = useState(false)
  const [focus, setFocus] = useState<Door['world'] | null>(null)

  useEffect(() => {
    let cancelled = false
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = async () => {
      const { createHero } = await import('./engine')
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
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('themechange', onTheme)
    return () => {
      cancelled = true
      if (hasIdle) cancelIdleCallback(idle as number)
      else clearTimeout(idle)
      io.disconnect()
      removeEventListener('pointermove', onMove)
      removeEventListener('themechange', onTheme)
      api.current?.destroy()
    }
  }, [])

  const point = (world: Door['world'] | null) => {
    setFocus(world)
    api.current?.setProgress(world === 'axiom' ? 1 : 0)
  }

  return (
    <section ref={section} className={styles.hero} data-focus={focus ?? 'none'} aria-labelledby="hero-title">
      <canvas ref={canvas} className={styles.canvas} data-live={live} aria-hidden="true" onClick={() => api.current?.jump()} />
      <h1 id="hero-title" className={styles.title}>
        {name}
      </h1>
      <nav className={styles.doors} aria-label="Portfolio">
        {doors.map((d) => (
          <Link
            key={d.href}
            href={d.href}
            className={styles.door}
            data-world={d.world}
            onPointerEnter={(e) => e.pointerType !== 'touch' && point(d.world)}
            onPointerLeave={() => point(null)}
            onFocus={() => point(d.world)}
            onBlur={() => point(null)}
          >
            <span className={styles.n}>{d.n}</span>
            <Scramble text={d.title} glyphs={d.world === 'axiom' ? 'hard' : 'math'} className={styles.doorTitle} />
            <span className={styles.sub}>
              {d.sub} <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </nav>
      {live && (
        <p className={styles.hint} aria-hidden="true">
          {label} · {hint}
        </p>
      )}
    </section>
  )
}
