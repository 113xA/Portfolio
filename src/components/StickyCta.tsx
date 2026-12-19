'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './sticky.module.css'

/**
 * A call to action pinned to the bottom of small screens. It shows once the
 * visitor has scrolled past the first screen and hides while its target is
 * on screen, so it never covers the thing it points to.
 */
export function StickyCta({ href, label, target }: { href: string; label: string; target?: string }) {
  const [on, setOn] = useState(false)
  const inView = useRef(false)

  useEffect(() => {
    const el = target ? document.getElementById(target) : null
    const io = el ? new IntersectionObserver(([e]) => ((inView.current = e.isIntersecting), update())) : null
    if (el) io?.observe(el)
    function update() {
      setOn(scrollY > innerHeight * 0.8 && !inView.current)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => {
      io?.disconnect()
      removeEventListener('scroll', update)
    }
  }, [target])

  return (
    <a className={styles.cta} href={href} data-on={on} tabIndex={on ? 0 : -1} aria-hidden={!on}>
      <span>{label}</span>
      <span aria-hidden="true">→</span>
    </a>
  )
}
