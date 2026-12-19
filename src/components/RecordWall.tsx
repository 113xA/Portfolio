'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { Track } from '@/content/site'
import styles from './wall.module.css'

// A fixed waveform silhouette: decorative, the same on server and client.
const BARS = Array.from({ length: 96 }, (_, i) => 14 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)) * 86)

type Labels = { unreleased: string; extract: string; soon: string; play: string; pause: string; idle: string; soundcloudOnly: string; listenOn: string; sleeve: string; loading: string }

/**
 * Four sleeves. A click pulls the record out and plays the preview when the
 * track has one; the others point to SoundCloud. Power only ever ships its
 * 30-second extract.
 */
export function RecordWall({ tracks, labels, soundcloud }: { tracks: Track[]; labels: Labels; soundcloud: string }) {
  const [active, setActive] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [buffering, setBuffering] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const a = audio.current
    if (!a) return
    const time = () => setProgress(a.duration ? a.currentTime / a.duration : 0)
    const end = () => setPlaying(false)
    const wait = () => setBuffering(true)
    const go = () => setBuffering(false)
    a.addEventListener('timeupdate', time)
    a.addEventListener('ended', end)
    a.addEventListener('waiting', wait)
    a.addEventListener('loadstart', wait)
    a.addEventListener('playing', go)
    a.addEventListener('canplay', go)
    a.addEventListener('error', go)
    return () => {
      a.removeEventListener('timeupdate', time)
      a.removeEventListener('ended', end)
      a.removeEventListener('waiting', wait)
      a.removeEventListener('loadstart', wait)
      a.removeEventListener('playing', go)
      a.removeEventListener('canplay', go)
      a.removeEventListener('error', go)
    }
  }, [])

  const pick = async (i: number) => {
    const a = audio.current
    setActive(i)
    setProgress(0)
    const src = tracks[i].audio
    if (!a) return
    a.pause()
    if (!src) {
      setPlaying(false)
      return
    }
    a.src = src
    try {
      await a.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  const toggle = async () => {
    const a = audio.current
    if (!a) return
    if (active < 0 || !tracks[active].audio) {
      const first = tracks.findIndex((t) => t.audio)
      if (first >= 0) await pick(first)
      return
    }
    if (a.paused) {
      await a.play().catch(() => undefined)
      setPlaying(!a.paused)
    } else {
      a.pause()
      setPlaying(false)
    }
  }

  const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    e.currentTarget.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateZ(16px)`
  }

  const current = active >= 0 ? tracks[active] : null

  return (
    <div>
      <ul className={styles.wall}>
        {tracks.map((t, i) => (
          <li key={t.slug}>
            <button
              type="button"
              className={styles.rec}
              data-on={active === i}
              data-spin={active === i && playing}
              onClick={() => pick(i)}
              onPointerMove={tilt}
              onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
              aria-pressed={active === i}
            >
              <span className={styles.disc} aria-hidden="true" />
              <span className={styles.sleeve}>
                {t.unreleased && <span className={styles.tag}>{labels.unreleased}</span>}
                {t.cover ? (
                  <Image src={t.cover} alt={`${labels.sleeve} ${t.title}`} width={800} height={800} sizes="(max-width: 800px) 50vw, 25vw" />
                ) : (
                  <span className={styles.blank}>
                    {t.title}
                    <small>{labels.soon}</small>
                  </span>
                )}
              </span>
              <span className={styles.meta}>
                <span>{t.title}</span>
                <small>
                  {t.artists}
                  {t.audio && t.unreleased ? ` · ${labels.extract}` : ''}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.player} role="group" aria-label={current ? current.title : labels.idle}>
        <button
          type="button"
          onClick={toggle}
          aria-label={buffering ? labels.loading : playing ? labels.pause : labels.play}
          aria-busy={buffering}
          data-loading={buffering}
          className={styles.play}
        >
          {buffering ? <span className={styles.spin} aria-hidden="true" /> : playing ? '❚❚' : '▶'}
        </button>
        <div className={styles.wave} aria-hidden="true">
          {BARS.map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} data-p={i / BARS.length < progress} />
          ))}
        </div>
        <span className={styles.now} aria-live="polite">
          {current ? (
            current.audio ? (
              `${current.title} · ${current.artists}`
            ) : (
              <a href={soundcloud} target="_blank" rel="noreferrer">
                {current.title} · {labels.listenOn} ↗
              </a>
            )
          ) : (
            labels.idle
          )}
        </span>
      </div>
      <audio ref={audio} preload="none" />
    </div>
  )
}
