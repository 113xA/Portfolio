"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Play, ExternalLink } from "lucide-react"

const SPOTIFY_ARTIST_ID = "08y9D7IfS2J2n25PhNdEDm"

const featuredTracks = [
  { title: "Prison", plays: "13.5K" },
  { title: "Nothing To Lose", plays: "—" },
  { title: "Til Sunrise (feat. Vivianity)", plays: "—" },
  { title: "High in the Sky", plays: "—" },
  { title: "Goliath", plays: "—" },
]

function WaveformVisualizer({ isActive }: { isActive: boolean }) {
  return (
    <div className="flex items-end gap-[2px] h-4">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-[3px] bg-primary rounded-sm"
          animate={isActive ? {
            height: [4, 12 + Math.random() * 4, 6, 14, 4],
          } : { height: 4 }}
          transition={{
            duration: 0.5,
            repeat: isActive ? Infinity : 0,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

export default function ArtistSpotifyWidget() {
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
      {/* Spotify Embed - Artist Page */}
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
            background: 'transparent',
          }}
        />
        <div className="absolute inset-0 pointer-events-none border border-primary/10" />
      </div>

      {/* Custom Track List Below Embed */}
      <div className="p-6 border-t border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <WaveformVisualizer isActive={isPlaying} />
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
              Top Tracks
            </span>
          </div>
          <a
            href={`https://open.spotify.com/artist/${SPOTIFY_ARTIST_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <span className="text-[10px] font-mono uppercase tracking-wider">Open Spotify</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="space-y-2">
          {featuredTracks.map((track, index) => (
            <motion.button
              key={track.title}
              className={`w-full flex items-center gap-4 p-3 border transition-all duration-300 text-left ${
                activeTrack === index
                  ? "border-primary/50 bg-primary/10"
                  : "border-primary/10 bg-transparent hover:border-primary/30 hover:bg-primary/5"
              }`}
              onClick={() => {
                setActiveTrack(index)
                setIsPlaying(true)
              }}
              whileTap={{ scale: 0.99 }}
            >
              <div className={`w-8 h-8 flex items-center justify-center border ${
                activeTrack === index ? "border-primary bg-primary" : "border-primary/30"
              }`}>
                {activeTrack === index && isPlaying ? (
                  <motion.div
                    className="flex items-end gap-[2px] h-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        className={`w-[2px] rounded-sm ${activeTrack === index ? "bg-primary-foreground" : "bg-primary"}`}
                        animate={{ height: [3, 8, 5, 10, 3] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.15,
                        }}
                      />
                    ))}
                  </motion.div>
                // Generate random heights only client-side
                const randomHeights = React.useMemo(() => {
                  return [4, 12 + Math.random() * 4, 6, 14, 4]
                }, [])
                return (
                  <div className="flex items-end gap-[2px] h-4">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-[3px] bg-primary rounded-sm"
                        animate={isActive ? {
                          height: randomHeights,
                        } : { height: 4 }}
                        transition={{
                          duration: 0.5,
                          repeat: isActive ? Infinity : 0,
                          delay: i * 0.1,
                        }}
                      />
                    ))}
                  </div>
                )
                {String(index + 1).padStart(2, "0")}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Bottom accent */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </motion.div>
  )
}
