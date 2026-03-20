"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Play, ExternalLink } from "lucide-react"

const SPOTIFY_ARTIST_ID = "08y9D7IfS2J2n25PhNdEDm"

// Dummy WaveformVisualizer component for completeness
function WaveformVisualizer({ isActive }: { isActive: boolean }) {
  return (
    <div className={`w-6 h-3 flex items-end gap-[2px] ${isActive ? "bg-primary" : "bg-muted"}`}></div>
  );
}

export default function ArtistSpotifyWidget() {
  const [activeTrack, setActiveTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const featuredTracks = [
    { title: "Prison", plays: "13.5K" },
    { title: "Nothing To Lose", plays: "—" },
    { title: "Til Sunrise (feat. Vivianity)", plays: "—" },
    { title: "High in the Sky", plays: "—" },
    { title: "Goliath", plays: "—" },
  ];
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
          style={{ borderRadius: 0, background: 'transparent' }}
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
                setActiveTrack(index);
                setIsPlaying(true);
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
                    {[3, 8, 5].map((height, i) => (
                      <motion.div
                        key={i}
                        className={`w-[2px] rounded-sm ${activeTrack === index ? "bg-primary-foreground" : "bg-primary"}`}
                        animate={{ height }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.15,
                        }}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <WaveformVisualizer isActive={false} />
                )}
                {String(index + 1).padStart(2, "0")}
              </div>
              <span className="font-mono text-xs text-muted-foreground flex-1">
                {track.title}
              </span>
              <span className="text-xs text-muted-foreground">
                {track.plays}
              </span>
              <Play className="w-4 h-4 text-primary" />
            </motion.button>
          ))}
        </div>
      </div>
      {/* Bottom accent */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </motion.div>
  );
}
