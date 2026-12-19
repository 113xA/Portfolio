'use client'

import { useEffect, useRef, type ElementType, type ReactNode } from 'react'
import { scrambleFrame } from '@/lib/scramble'

const GLYPHS = { math: '∂∇ψ∑∫λπ≈∞01', hard: '▚▞█▓▒░╳/\\|#' } as const

type Props = {
  text: string
  as?: ElementType
  glyphs?: keyof typeof GLYPHS
  className?: string
  id?: string
  /** Plays once when it scrolls into view, as well as on hover and focus. */
  onView?: boolean
  children?: ReactNode
}

/**
 * Letters cycle through glyphs before they settle. Screen readers get the
 * real text through aria-label; reduced motion shows it straight away.
 */
export function Scramble({ text, as: Tag = 'span', glyphs = 'math', className, id, onView }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    const play = () => {
      window.clearInterval(timer)
      let frame = 0
      const total = 16
      timer = window.setInterval(() => {
        frame++
        el.textContent = scrambleFrame(text, frame / total, GLYPHS[glyphs])
        if (frame >= total) window.clearInterval(timer)
      }, 34)
    }
    const host = (el.closest('a,button') as HTMLElement | null) ?? el
    host.addEventListener('mouseenter', play)
    host.addEventListener('focus', play)
    let io: IntersectionObserver | undefined
    if (onView) {
      io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          play()
          io?.disconnect()
        }
      })
      io.observe(el)
    }
    return () => {
      window.clearInterval(timer)
      host.removeEventListener('mouseenter', play)
      host.removeEventListener('focus', play)
      io?.disconnect()
      el.textContent = text
    }
  }, [text, glyphs, onView])

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {text}
    </Tag>
  )
}
