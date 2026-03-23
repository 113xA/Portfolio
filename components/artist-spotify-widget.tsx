"use client"

import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { ExternalLink } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"


// Validate required environment variables at runtime
function getEnvVar(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback
  if (!value) {
    if (typeof window !== "undefined") {
      // Show a warning in the browser console
      // eslint-disable-next-line no-console
      console.warn(`Missing required environment variable: ${name}`)
    } else {
      // Throw on server for critical envs
      throw new Error(`Missing required environment variable: ${name}`)
    }
  }
  return value!
}

export const SPOTIFY_ARTIST_ID = getEnvVar("NEXT_PUBLIC_SPOTIFY_ARTIST_ID", "08y9D7IfS2J2n25PhNdEDm")

const spotifyTrackIds = (process.env.NEXT_PUBLIC_SPOTIFY_TRACK_IDS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)

const featuredTracks = [
  { title: "Prison", plays: "13.5K" },
  { title: "Nothing To Lose", plays: "—" },
  { title: "Til Sunrise (feat. Vivianity)", plays: "—" },
  { title: "High in the Sky", plays: "—" },
  { title: "Goliath", plays: "—" },
]

function Bars({ active }: { active: boolean }) {
  const heights = useMemo(() => [4, 12, 6, 14, 4], [])

  return (
    <div className="flex items-end gap-[2px] h-4">
      {heights.map((h, i) => (
        <motion.div
          key={i}
          className="w-[3px] bg-primary rounded-sm"
          animate={active ? { height: h } : { height: 4 }}
          transition={{
            duration: 0.5,
            repeat: active ? Infinity : 0,
            delay: i * 0.07,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

export default function ArtistSpotifyWidget() {
  const { t } = useLanguage()
  const [activeTrack, setActiveTrack] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  return (
    <motion.div
      className="border border-primary/30 bg-card/80 backdrop-blur-sm overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: 0.1 }}
    >
      <div className="relative">
        <iframe
          src={`https://open.spotify.com/embed/artist/${SPOTIFY_ARTIST_ID}?utm_source=generator&theme=0`}
          width="100%"
          height="352"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className="w-full"
          style={{
            borderRadius: 0,
            background: "transparent",
          }}
        />
        <div className="absolute inset-0 pointer-events-none border border-primary/10" />
      </div>

      <div className="p-6 border-t border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Bars active={isPlaying} />
            <span className="text-[10px] font-mono text-foreground uppercase tracking-[0.2em]">
              {t("spotify.topTracks")}
            </span>
          </div>
          <a
            href={`https://open.spotify.com/artist/${SPOTIFY_ARTIST_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-primary-foreground hover:text-primary transition-colors"
          >
            <span className="text-[10px] font-mono text-primary-foreground uppercase tracking-wider">
              {t("spotify.openSpotify")}
            </span>
            <ExternalLink className="w-3 h-3 text-primary-foreground" />
          </a>
        </div>

        <div className="space-y-2">
          {featuredTracks.map((track, index) => {
            const selected = activeTrack === index
            return (
              <motion.button
                key={track.title}
                type="button"
                className={`w-full flex items-center gap-4 p-3 border transition-all duration-300 text-left ${
                  selected
                    ? "border-primary/50 bg-primary/10"
                    : "border-primary/10 bg-transparent hover:border-primary/30 hover:bg-primary/5"
                }`}
                onClick={() => {
                  setActiveTrack(index)
                  setIsPlaying(true)
                }}
                whileTap={{ scale: 0.99 }}
              >
                <div
                  className={`w-10 h-10 flex items-center justify-center border ${
                    selected ? "border-primary bg-primary" : "border-primary/30"
                  }`}
                >
                  {selected && isPlaying ? (
                    <div className="px-1 py-1">
                      <Bars active />
                    </div>
                  ) : (
                    <span className="text-[11px] font-mono text-primary-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{track.title}</div>
                  <div className="text-xs text-foreground font-mono">{track.plays}</div>
                </div>
              </motion.button>
            )
          })}
        </div>

        {spotifyTrackIds.length > 0 && (
          <div className="mt-6 space-y-3">
            <div className="text-[10px] font-mono text-foreground uppercase tracking-[0.2em]">
              {t("spotify.embeddedTracks")}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {spotifyTrackIds.slice(0, 4).map((id, i) => (
                <div key={`${id}-${i}`} className="border border-primary/20 rounded-xl overflow-hidden">
                  <iframe
                    src={`https://open.spotify.com/embed/track/${id}`}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="w-full"
                    style={{ background: "transparent" }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </motion.div>
  )
}
