"use client"

import { useState } from "react"

/** Turns a Spotify page address into its embed address, or null if it isn't one. */
function embedUrl(url: string): string | null {
  const match = url.match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?(artist|album|track|playlist)\/([A-Za-z0-9]+)/)
  return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}` : null
}

/** Nothing loads from Spotify until the visitor asks, which saves weight and tracking. */
export function SpotifyPlayer({ url, title, label, notice }: { url: string; title: string; label: string; notice: string }) {
  const [loaded, setLoaded] = useState(false)
  const src = embedUrl(url)
  if (!src) return null

  if (loaded) {
    return (
      <iframe
        src={src}
        title={title}
        width="100%"
        height="352"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        className="block border-0"
      />
    )
  }
  return (
    <div className="flex flex-wrap items-baseline gap-4 border-y border-border py-6">
      <button type="button" className="button" onClick={() => setLoaded(true)}>
        {label}
      </button>
      <p className="text-sm text-muted-foreground">{notice}</p>
    </div>
  )
}
