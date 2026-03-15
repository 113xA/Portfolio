"use client"

import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion"
import { useRef, useState, useEffect } from "react"
import { Play, Pause, SkipForward, SkipBack, Volume2, ExternalLink } from "lucide-react"
import { PageTransition } from "@/components/page-transition"

const discography = [
  { title: "CHAOS ENGINE", year: "2025", type: "EP", tracks: 6 },
  { title: "DISTORTION", year: "2024", type: "Single", tracks: 1 },
  { title: "RAW POWER", year: "2024", type: "Album", tracks: 12 },
  { title: "ANTI-MELODY", year: "2023", type: "EP", tracks: 4 },
  { title: "KICKDRUM THEORY", year: "2023", type: "Album", tracks: 10 },
  { title: "HARDSTYLE GENESIS", year: "2022", type: "Single", tracks: 1 },
]

function NoiseOverlay() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03]">
      <svg className="w-full h-full">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
    </div>
  )
}

function GlitchText({ children, className = "" }: { children: string; className?: string }) {
  const [isGlitching, setIsGlitching] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsGlitching(true)
      setTimeout(() => setIsGlitching(false), 150)
    }, 3000 + Math.random() * 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <AnimatePresence>
        {isGlitching && (
          <>
            <motion.span
              className="absolute inset-0 text-cyan-400 z-0"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: [-2, 2, -1, 1, 0], opacity: [0, 1, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 45%, 0 45%)" }}
            >
              {children}
            </motion.span>
            <motion.span
              className="absolute inset-0 text-red-400 z-0"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: [2, -2, 1, -1, 0], opacity: [0, 1, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{ clipPath: "polygon(0 55%, 100% 55%, 100% 100%, 0 100%)" }}
            >
              {children}
            </motion.span>
          </>
        )}
      </AnimatePresence>
    </span>
  )
}

function SpotifyWidget() {
  const [isPlaying, setIsPlaying] = useState(true)
  const [progress, setProgress] = useState(35)

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setProgress((p) => (p >= 100 ? 0 : p + 0.5))
      }, 100)
      return () => clearInterval(interval)
    }
  }, [isPlaying])

  return (
    <motion.div
      className="border-4 border-foreground bg-background p-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
          Now Playing on Spotify
        </span>
      </div>

      <div className="flex gap-6">
        <motion.div
          className="w-24 h-24 bg-foreground/10 border-2 border-foreground flex items-center justify-center shrink-0"
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={{ duration: 3, repeat: isPlaying ? Infinity : 0, ease: "linear" }}
        >
          <div className="w-8 h-8 rounded-full bg-foreground/20 border border-foreground" />
        </motion.div>

        <div className="flex-1 min-w-0">
          <h4 className="text-xl font-mono font-bold text-foreground truncate">CHAOS ENGINE</h4>
          <p className="text-muted-foreground font-mono text-sm mb-4">RAWSTYLE ARTIST</p>

          <div className="mb-3">
            <div className="h-1 bg-foreground/20 w-full">
              <motion.div
                className="h-full bg-foreground"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground font-mono mt-1">
              <span>1:24</span>
              <span>4:02</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-foreground/10 transition-colors">
              <SkipBack className="w-5 h-5 text-foreground" />
            </button>
            <button
              className="p-3 bg-foreground text-background hover:opacity-80 transition-opacity"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            <button className="p-2 hover:bg-foreground/10 transition-colors">
              <SkipForward className="w-5 h-5 text-foreground" />
            </button>
            <div className="ml-auto flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-muted-foreground" />
              <div className="w-20 h-1 bg-foreground/20">
                <div className="w-3/4 h-full bg-foreground" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function CDStackItem({
  item,
  index,
  totalItems,
}: {
  item: typeof discography[0]
  index: number
  totalItems: number
}) {
  const [isHovered, setIsHovered] = useState(false)
  const y = useMotionValue(0)
  const springY = useSpring(y, { damping: 20, stiffness: 300 })

  return (
    <motion.div
      className="relative cursor-pointer"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseEnter={() => {
        setIsHovered(true)
        y.set(-20)
      }}
      onMouseLeave={() => {
        setIsHovered(false)
        y.set(0)
      }}
      style={{ zIndex: totalItems - index }}
    >
      <motion.div
        className="border-4 border-foreground bg-background p-6 flex gap-6"
        style={{ y: springY }}
        animate={{
          x: isHovered ? 20 : 0,
          boxShadow: isHovered
            ? "8px 8px 0px 0px var(--foreground)"
            : "0px 0px 0px 0px var(--foreground)",
        }}
        transition={{ duration: 0.2 }}
      >
        <div className="w-20 h-20 border-2 border-foreground bg-foreground/5 flex items-center justify-center shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/10 to-transparent" />
          <div className="w-8 h-8 rounded-full border-2 border-foreground" />
          <div className="absolute w-2 h-2 rounded-full bg-foreground top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h4 className="text-xl font-mono font-bold text-foreground">{item.title}</h4>
              <span className="text-xs font-mono text-muted-foreground border border-foreground/30 px-2 py-0.5">
                {item.type}
              </span>
            </div>
            <p className="text-sm font-mono text-muted-foreground">
              {item.year} • {item.tracks} {item.tracks === 1 ? "Track" : "Tracks"}
            </p>
          </div>

          <motion.div
            className="flex items-center gap-2 text-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <span className="text-xs font-mono uppercase tracking-wider">Listen Now</span>
            <ExternalLink className="w-3 h-3" />
          </motion.div>
        </div>

        <div className="flex items-center">
          <span className="text-6xl font-mono font-bold text-foreground/10">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}

function BrutalistButton({ children }: { children: React.ReactNode }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.button
      className="relative border-4 border-foreground bg-background px-8 py-4 font-mono font-bold uppercase tracking-wider text-foreground overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="absolute inset-0 bg-foreground"
        initial={{ x: "-100%" }}
        animate={{ x: isHovered ? "0%" : "-100%" }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      />
      <motion.span
        className="relative z-10"
        animate={{ color: isHovered ? "var(--background)" : "var(--foreground)" }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.span>
    </motion.button>
  )
}

function StatsGrid() {
  const stats = [
    { label: "Releases", value: "24" },
    { label: "Streams", value: "2.4M" },
    { label: "Events", value: "156" },
    { label: "Countries", value: "18" },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          className="border-4 border-foreground p-6 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
        >
          <span className="text-4xl md:text-5xl font-mono font-bold text-foreground block mb-2">
            {stat.value}
          </span>
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            {stat.label}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

export default function ArtistPage() {
  return (
    <PageTransition>
      <NoiseOverlay />
      <main className="min-h-screen bg-background pt-24 pb-20">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          {/* Hero Section */}
          <section className="mb-20">
            <motion.div
              className="mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-[0.3em] block mb-4">
                // RAWSTYLE PRODUCER & DJ
              </span>
              <h1 className="text-6xl md:text-8xl lg:text-9xl font-mono font-black text-foreground leading-none mb-6">
                <GlitchText>ARTIST</GlitchText>
              </h1>
              <div className="h-1 w-32 bg-foreground mb-6" />
              <p className="text-lg md:text-xl font-mono text-muted-foreground max-w-xl leading-relaxed">
                Pushing the boundaries of hard dance music. Raw kicks. 
                Distorted screeches. Uncompromising energy.
              </p>
            </motion.div>

            <motion.div
              className="flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <BrutalistButton>Latest Release</BrutalistButton>
              <BrutalistButton>Tour Dates</BrutalistButton>
            </motion.div>
          </section>

          {/* Stats */}
          <section className="mb-20">
            <StatsGrid />
          </section>

          {/* Now Playing Widget */}
          <section className="mb-20">
            <motion.h2
              className="text-xs font-mono text-muted-foreground uppercase tracking-[0.3em] mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              // CURRENT TRACK
            </motion.h2>
            <SpotifyWidget />
          </section>

          {/* Discography */}
          <section className="mb-20">
            <motion.div
              className="flex items-end justify-between mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div>
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-[0.3em] block mb-2">
                  // RELEASES
                </span>
                <h2 className="text-4xl md:text-5xl font-mono font-black text-foreground">
                  <GlitchText>DISCOGRAPHY</GlitchText>
                </h2>
              </div>
              <span className="text-sm font-mono text-muted-foreground hidden md:block">
                {discography.length} RELEASES
              </span>
            </motion.div>

            <div className="space-y-4">
              {discography.map((item, i) => (
                <CDStackItem
                  key={item.title}
                  item={item}
                  index={i}
                  totalItems={discography.length}
                />
              ))}
            </div>
          </section>

          {/* About Section */}
          <section className="mb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div
                className="border-4 border-foreground p-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-[0.3em] block mb-4">
                  // BIOGRAPHY
                </span>
                <p className="font-mono text-foreground leading-relaxed mb-4">
                  Born from the underground hard dance scene, ARTIST has been 
                  pushing sonic boundaries since 2018. Known for aggressive 
                  kicks and atmospheric breakdowns.
                </p>
                <p className="font-mono text-muted-foreground leading-relaxed">
                  Featured at Defqon.1, Supremacy, and Qapital. 
                  Signed to END OF LINE Recordings.
                </p>
              </motion.div>

              <motion.div
                className="border-4 border-foreground p-8"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-[0.3em] block mb-4">
                  // CONTACT
                </span>
                <div className="space-y-4 font-mono">
                  <div>
                    <span className="text-muted-foreground text-sm block">Booking</span>
                    <span className="text-foreground">booking@artist-music.com</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-sm block">Management</span>
                    <span className="text-foreground">mgmt@artist-music.com</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-sm block">Press</span>
                    <span className="text-foreground">press@artist-music.com</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Footer CTA */}
          <section>
            <motion.div
              className="border-4 border-foreground p-8 md:p-12 text-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <h3 className="text-3xl md:text-5xl font-mono font-black text-foreground mb-4">
                <GlitchText>JOIN THE MOVEMENT</GlitchText>
              </h3>
              <p className="font-mono text-muted-foreground mb-8 max-w-lg mx-auto">
                Subscribe for exclusive releases, tour announcements, and behind-the-scenes content.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <input
                  type="email"
                  placeholder="YOUR@EMAIL.COM"
                  className="w-full sm:w-auto px-6 py-4 border-4 border-foreground bg-transparent font-mono text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <BrutalistButton>Subscribe</BrutalistButton>
              </div>
            </motion.div>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
