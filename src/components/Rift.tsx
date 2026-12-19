'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import styles from './rift.module.css'

/**
 * The passage into Axiom: the screen tears open along a jagged line as you
 * scroll, and the other world shows through the gap.
 */
export function Rift({ children, hint }: { children: ReactNode; hint: string }) {
  const host = useRef<HTMLDivElement>(null)
  const tear = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    const t = tear.current
    if (!el || !t) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let seed = 7
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const jag = Array.from({ length: 36 }, (_, i) => [i / 35, rand() - 0.5])
    const paint = () => {
      const span = el.offsetHeight - innerHeight
      const q = reduced ? 1 : Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, span)))
      const w = q < 0.02 ? 0 : Math.pow(q, 1.5) * 62
      const top = jag.map(([x, j]) => `${x * 100}% ${50 - w - j * (2 + w * 0.22)}%`)
      const bottom = [...jag].reverse().map(([x, j]) => `${x * 100}% ${50 + w + j * (2 + w * 0.22) * -0.8}%`)
      t.style.clipPath = w === 0 ? 'polygon(0 50%, 100% 50%, 100% 50%, 0 50%)' : `polygon(${top.join(',')}, ${bottom.join(',')})`
      t.style.transform = `scale(${1 + (1 - q) * 0.08})`
      el.style.setProperty('--q', String(q))
    }
    paint()
    addEventListener('scroll', paint, { passive: true })
    addEventListener('resize', paint)
    return () => {
      removeEventListener('scroll', paint)
      removeEventListener('resize', paint)
    }
  }, [])

  return (
    <div ref={host} className={styles.rift}>
      <div className={styles.stage}>
        <p className={styles.hint} aria-hidden="true">
          {hint}
        </p>
        <div ref={tear} className={styles.tear}>
          {children}
        </div>
      </div>
    </div>
  )
}
