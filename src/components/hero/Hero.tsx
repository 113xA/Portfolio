'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Scramble } from '../Scramble'
import type { Scene } from './scene'
import styles from './hero.module.css'

export type Chapter = { href: string; n: string; title: string; sub: string; cta: string; world: 'ingenieur' | 'axiom' }

type Props = { name: string; scrollLabel: string; hint: string; loading: string; chapters: [Chapter, Chapter] }

// Where each chapter's text is fully shown, as scroll progress through the home.
const WINDOWS = { ingenieur: [0.42, 0.5, 0.64, 0.72], axiom: [0.86, 0.93, 1.01, 1.02] } as const

const fade = (p: number, [a, b, c, d]: readonly number[]) => (p < a || p > d ? 0 : p < b ? (p - a) / (b - a) : p > c ? 1 - (p - c) / (d - c) : 1)

/**
 * The home as one scroll-driven 3D scene ("Monolithe tranché"): a black
 * monolith is cut into slices like a scan for Ingénieur, then its slices beat
 * like a loudspeaker for Axiom. The links are real links from the first paint;
 * three.js and the scene load once the browser is idle.
 */
export function Hero({ name, scrollLabel, hint, loading, chapters }: Props) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const panels = useRef<Record<string, HTMLDivElement | null>>({})
  const api = useRef<Scene | null>(null)
  const [state, setState] = useState<'loading' | 'live' | 'off'>('loading')
  const live = state === 'live'

  useEffect(() => {
    let cancelled = false
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const progress = () => {
      const el = section.current
      if (!el) return 0
      const span = el.offsetHeight - innerHeight
      return span > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / span)) : 0
    }
    const onScroll = () => {
      const p = progress()
      api.current?.setProgress(p)
      if (intro.current) {
        const o = Math.max(0, 1 - p / 0.08)
        intro.current.style.opacity = String(o)
        intro.current.style.visibility = o === 0 ? 'hidden' : ''
      }
      for (const c of chapters) {
        const el = panels.current[c.world]
        if (!el) continue
        const o = fade(p, WINDOWS[c.world])
        el.style.opacity = String(o)
        el.style.transform = `translateY(${(1 - o) * 24}px)`
        el.dataset.on = String(o > 0.5)
      }
    }
    const start = async () => {
      if (cancelled) return
      await document.fonts?.load('400 30px "JetBrains Mono Variable"').catch(() => undefined)
      const { createScene } = await import('./scene')
      if (cancelled || !canvas.current) return
      try {
        api.current = createScene({ canvas: canvas.current, reducedMotion: reduced })
      } catch (e) {
        console.error(e)
        api.current = null
      }
      // Without WebGL the page stays a plain, working typographic page.
      if (!api.current) return setState('off')
      api.current.setInk(document.documentElement.dataset.theme !== 'light')
      api.current.setProgress(progress())
      setState('live')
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
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('themechange', onTheme)
    return () => {
      cancelled = true
      if (hasIdle) cancelIdleCallback(idle as number)
      else clearTimeout(idle)
      io.disconnect()
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      removeEventListener('pointermove', onMove)
      removeEventListener('themechange', onTheme)
      api.current?.destroy()
    }
  }, [chapters])

  return (
    <section ref={section} className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} data-live={live} aria-hidden="true" onClick={() => api.current?.jump()} />
        <h1 id="hero-title" className={styles.title}>
          {name}
        </h1>

        {state === 'loading' ? (
          <div className={styles.loader} role="status">
            <span>{loading}</span>
            <i aria-hidden="true" />
          </div>
        ) : null}

        <div ref={intro} className={styles.intro}>
          <nav className={styles.quick} aria-label={name}>
            {chapters.map((c) => (
              <Link key={c.world} href={c.href} data-world={c.world}>
                <span>{c.n}</span> {c.title} <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
          <p className={styles.scroll} aria-hidden="true">
            <span>{scrollLabel} ↓</span>
            {live && <span>{hint}</span>}
          </p>
        </div>

        {chapters.map((c) => (
          <div
            key={c.world}
            ref={(el) => {
              panels.current[c.world] = el
            }}
            className={styles.panel}
            data-world={c.world}
            style={{ opacity: 0 }}
          >
            <span className={styles.n}>{c.n}</span>
            <Scramble as="h2" text={c.title} glyphs={c.world === 'axiom' ? 'hard' : 'math'} className={styles.panelTitle} onView />
            <p className={styles.sub}>{c.sub}</p>
            <Link href={c.href} className={styles.cta}>
              {c.cta} <span aria-hidden="true">→</span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
