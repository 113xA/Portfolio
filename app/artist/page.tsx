"use client"

import dynamic from "next/dynamic"
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import { ExternalLink, Play, Headphones } from "lucide-react"
import { PageTransition } from "@/components/page-transition"
import { useLanguage } from "@/contexts/language-context"
import { useResponsiveAnimation } from "@/hooks/useResponsiveAnimation"
import { useIsMobile } from "@/hooks/use-mobile"
import { useCmsPage } from "@/hooks/useCmsPage"
import { SPOTIFY_ARTIST_ID } from "@/components/artist-spotify-widget"

const discography = [
  { title: "HIGH IN THE SKY", year: "2025", type: "Single", tracks: 1 },
  { title: "TIL SUNRISE", year: "2025", type: "Single", tracks: 1, feat: "Vivianity" },
  { title: "NOTHING TO LOSE", year: "2025", type: "Single", tracks: 1 },
  { title: "PRISON", year: "2025", type: "Single", tracks: 1 },
  { title: "GBANG", year: "2024", type: "Single", tracks: 1 },
  { title: "HORIZON", year: "2024", type: "Single", tracks: 1 },
  { title: "GOLIATH", year: "2023", type: "Single", tracks: 1 },
]

function ScanlineOverlay({ opacity }: { opacity: number }) {
  if (opacity === 0) return null
  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, var(--theme-accent, rgba(34,197,94,0.03)) 2px, var(--theme-accent, rgba(34,197,94,0.03)) 4px)',
          opacity: opacity,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.3) 100%)',
          opacity: opacity * 0.5,
        }}
      />
    </div>
  )
}

function NoiseOverlay({ opacity }: { opacity: number }) {
  if (opacity === 0) return null
  return (
    <div className="fixed inset-0 pointer-events-none z-50" style={{ opacity }}>
      <svg className="w-full h-full">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch" />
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
    // Generate random interval only client-side
    const intervalDelay = 4000 + Math.random() * 3000
    const interval = setInterval(() => {
      setIsGlitching(true)
      setTimeout(() => setIsGlitching(false), 100)
    }, intervalDelay)
    return () => clearInterval(interval)
  }, [])

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <AnimatePresence>
        {isGlitching && (
          <>
            <motion.span
              className="absolute inset-0 text-primary/80 z-0"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: [-3, 3, -2, 1, 0], opacity: [0, 0.8, 0.8, 0.8, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 33%, 0 33%)" }}
            >
              {children}
            </motion.span>
            <motion.span
              className="absolute inset-0 text-accent/60 z-0"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: [3, -3, 2, -1, 0], opacity: [0, 0.8, 0.8, 0.8, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              style={{ clipPath: "polygon(0 66%, 100% 66%, 100% 100%, 0 100%)" }}
            >
              {children}
            </motion.span>
          </>
        )}
      </AnimatePresence>
    </span>
  )
}

function SpotifyEmbedLoading() {
  const { t } = useLanguage()
  const cms = useCmsPage("artist")
  return (
    <div className="border-2 border-primary/30 bg-card/50 p-8 animate-pulse h-[380px] flex items-center justify-center">
      <div className="text-primary/50 font-mono text-sm">
        {cms("artist.loadingSpotify", t("artist.loadingSpotify"))}
      </div>
    </div>
  )
}

const SpotifyEmbed = dynamic(() => import("@/components/artist-spotify-widget"), {
  ssr: false,
  loading: () => <SpotifyEmbedLoading />,
})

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
  const { t } = useLanguage()
  const cms = useCmsPage("artist")
  const tx = (key: string) => cms(key, t(key))

  return (
    <motion.div
      className="relative cursor-pointer group"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onMouseEnter={() => {
        setIsHovered(true)
        y.set(-10)
      }}
      onMouseLeave={() => {
        setIsHovered(false)
        y.set(0)
      }}
      style={{ zIndex: totalItems - index }}
    >
      <motion.div
        className="border border-primary/30 bg-card/80 backdrop-blur-sm p-5 flex gap-5 transition-colors duration-300"
        style={{ y: springY }}
        animate={{
          borderColor: isHovered ? "hsl(var(--primary) / 0.8)" : "hsl(var(--primary) / 0.3)",
          boxShadow: isHovered
            ? "0 0 30px hsl(var(--primary) / 0.2), inset 0 0 30px hsl(var(--primary) / 0.05)"
            : "none",
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Vinyl disc visual */}
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-background border border-primary/30 flex items-center justify-center shrink-0 relative overflow-hidden group-hover:border-primary/60 transition-colors">
          <div className="absolute inset-2 rounded-full border border-primary/20" />
          <div className="absolute inset-4 rounded-full border border-primary/10" />
          <div className="w-3 h-3 rounded-full bg-primary/30 group-hover:bg-primary/60 transition-colors" />
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0%, hsl(var(--primary) / 0.1) 10%, transparent 20%)',
            }}
            animate={{ rotate: isHovered ? 360 : 0 }}
            transition={{ duration: 2, repeat: isHovered ? Infinity : 0, ease: "linear" }}
          />
        </div>

        <div className="flex-1 flex flex-col justify-center min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h4 className="text-lg font-mono font-bold text-card-foreground truncate">{item.title}</h4>
            <span className="text-[10px] font-mono text-primary/70 border border-primary/30 px-2 py-0.5 shrink-0">
              {item.type.toUpperCase()}
            </span>
          </div>
          <p className="text-xs font-mono text-muted-foreground">
            {item.year} · {item.tracks}{" "}
            {item.tracks === 1 ? tx("artist.track") : tx("artist.tracks")}
          </p>
        </div>

        <motion.div
          className="flex items-center gap-2 text-primary self-center"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 10 }}
          transition={{ duration: 0.2 }}
        >
          <Play className="w-4 h-4 fill-current" />
        </motion.div>

        <div className="flex items-center self-center">
          <span className="text-4xl font-mono font-bold text-primary/10 group-hover:text-primary/20 transition-colors">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}

function RawButton({ children, href, variant = "primary" }: { children: React.ReactNode; href?: string; variant?: "primary" | "secondary" }) {
  const [isHovered, setIsHovered] = useState(false)

  const content = (
    <motion.button
      className={`relative px-8 py-4 font-mono font-medium uppercase tracking-widest text-sm overflow-hidden transition-colors ${
        variant === "primary"
          ? "border border-primary text-primary bg-transparent"
          : "border border-primary/30 text-primary/70 bg-transparent"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="absolute inset-0 bg-primary"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isHovered ? 1 : 0 }}
        style={{ originX: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
      <motion.span
        className="relative z-10 flex items-center justify-center gap-2"
        animate={{ color: isHovered ? "hsl(var(--primary-foreground))" : "hsl(var(--primary))" }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.span>
    </motion.button>
  )

  if (href) {
    return <a href={href} target="_blank" rel="noopener noreferrer">{content}</a>
  }
  return content
}

function StatsGrid() {
  const [stats, setStats] = useState({
    releases: "7",
    followers: "38",
    popularity: "0",
    years: "5",
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/spotify")
        if (response.ok) {
          const data = await response.json()
          setStats({
            releases: String(data.totalAlbums || 7),
            followers: formatFollowers(data.followers || 38),
            popularity: String(data.popularity || 0),
            years: String(data.yearsActive || 5),
          })
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  function formatFollowers(num: number): string {
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M"
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K"
    return String(num)
  }

  const { t } = useLanguage()
  const cms = useCmsPage("artist")
  const tx = (key: string) => cms(key, t(key))

  const displayStats = [
    { label: tx("artist.stats.releases"), value: stats.releases, suffix: "" },
    { label: tx("artist.stats.followers"), value: stats.followers, suffix: "" },
    { label: tx("artist.stats.popularity"), value: stats.popularity, suffix: "%" },
    { label: tx("artist.stats.yearsActive"), value: stats.years, suffix: "" },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {displayStats.map((stat, i) => (
        <motion.div
          key={stat.label}
          className="border border-primary/20 bg-card/40 backdrop-blur-sm p-6 text-center relative overflow-hidden group"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
          whileHover={{ borderColor: "hsl(var(--primary) / 0.5)" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {isLoading ? (
            <div className="h-10 w-16 mx-auto bg-primary/20 animate-pulse rounded" />
          ) : (
            <span className="text-3xl md:text-4xl font-mono font-bold text-primary block mb-1">
              {stat.value}<span className="text-primary/60">{stat.suffix}</span>
            </span>
          )}
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
            {stat.label}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

function FloatingParticles({ particleCount }: { particleCount: number }) {
  if (particleCount === 0) return null
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {[...Array(particleCount)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/20 rounded-full"
          initial={{
            x: getDeterministicValue(i) * (typeof window !== 'undefined' ? window.innerWidth : 1000),
            y: getDeterministicValue(i+1) * (typeof window !== 'undefined' ? window.innerHeight : 800),
          }}
          animate={{
            y: [null, -100],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: 8 + getDeterministicValue(i+2) * 4,
            repeat: Infinity,
            delay: getDeterministicValue(i+3) * 5,
            ease: "linear",
          }}
        />
      ))}
    </div>
  )
}

function getDeterministicValue(i: number, seed = 0): number {
  return (((i + 1) * 17 + seed * 13) % 100) / 100
}

export default function ArtistPage() {
  const { t } = useLanguage()
  const cms = useCmsPage("artist")
  const tx = (key: string) => cms(key, t(key))
  const { overlayOpacity, particleCount, durationMultiplier } = useResponsiveAnimation()
  const isMobile = useIsMobile()

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        <NoiseOverlay opacity={overlayOpacity} />
        <ScanlineOverlay opacity={overlayOpacity} />
        <FloatingParticles particleCount={particleCount} />

        <main className="relative z-10 pt-16 md:pt-24 pb-20">
          <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
            {/* Hero Section */}
            <section className="mb-16 md:mb-24">
              <motion.div
                className="mb-8 md:mb-10 resize-smooth"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                <motion.span
                  className="text-[8px] md:text-[10px] font-mono text-muted-foreground uppercase tracking-[0.3em] md:tracking-[0.4em] block mb-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {tx("artist.taglineRaw")}
                </motion.span>

                <h1 className="sr-only">{tx("artist.hero")}</h1>
                <div className="mb-6 md:mb-8 max-w-2xl">
                  <img
                    src="/axiom-logo.png"
                    alt={tx("artist.hero")}
                    className="w-full h-auto"
                  />
                </div>

                <motion.div
                  className="h-px w-20 md:w-24 bg-gradient-to-r from-primary to-transparent mb-6 md:mb-8"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  style={{ originX: 0 }}
                />

                <motion.p
                  className="text-sm md:text-base lg:text-lg font-mono text-muted-foreground max-w-lg leading-relaxed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 * durationMultiplier }}
                >
                  {tx("artist.heroBio")}
                </motion.p>
              </motion.div>

              <motion.div
                className="flex flex-wrap gap-3 md:gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 * durationMultiplier, delay: 0.6 }}
              >
                <RawButton href={`https://open.spotify.com/artist/${SPOTIFY_ARTIST_ID}`}>
                  <Headphones className="w-4 h-4" />
                  {tx("artist.listenSpotify")}
                </RawButton>
                <RawButton variant="secondary" href="https://linktr.ee/113xA">
                  <ExternalLink className="w-4 h-4" />
                  {tx("artist.allPlatforms")}
                </RawButton>
              </motion.div>
            </section>

            {/* Stats */}
            <section className="mb-16 md:mb-24">
              <StatsGrid />
            </section>

            {/* Spotify Embed Section */}
            <section className="mb-16 md:mb-24">
              <motion.div
                className="flex items-center gap-3 mb-4 md:mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[8px] md:text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] md:tracking-[0.3em]">
                  {tx("artist.nowStreaming")}
                </span>
              </motion.div>
              <SpotifyEmbed />
            </section>

            {/* Discography */}
            <section className="mb-16 md:mb-24">
              <motion.div
                className="flex items-end justify-between mb-8 md:mb-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div>
                  <span className="text-[8px] md:text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] md:tracking-[0.3em] block mb-2 md:mb-3">
                    {tx("artist.archive")}
                  </span>
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-mono font-bold text-primary">
                    <GlitchText>{tx("artist.discography")}</GlitchText>
                  </h2>
                </div>
                <span className="text-xs font-mono text-muted-foreground hidden md:block">
                  {discography.length} {tx("artist.releases_count")}
                </span>
              </motion.div>

              <div className="space-y-2 md:space-y-3">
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
            <section className="mb-24">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                  className="border border-primary/20 bg-card/60 backdrop-blur-sm p-8 relative overflow-hidden"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl" />
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.3em] block mb-6">
                    {tx("artist.about")}
                  </span>
                  <p className="font-mono text-foreground/80 leading-relaxed mb-4 text-sm">
                    {tx("artist.bio1")}
                  </p>
                  <p className="font-mono text-muted-foreground leading-relaxed text-sm">
                    {tx("artist.bio2")}
                  </p>
                </motion.div>

                <motion.div
                  className="border border-primary/20 bg-card/60 backdrop-blur-sm p-8"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.3em] block mb-6">
                    {tx("artist.connect")}
                  </span>
                  <div className="space-y-4 font-mono text-sm">
                    <a href="https://linktr.ee/113xA" target="_blank" rel="noopener noreferrer" className="block group">
                      <span className="text-muted-foreground text-xs block mb-1">
                        {tx("artist.linkLabelLinktree")}
                      </span>
                      <span className="text-foreground/80 group-hover:text-primary transition-colors">linktr.ee/113xA</span>
                    </a>
                    <a href="mailto:music@music.113xa.live" className="block group">
                      <span className="text-muted-foreground text-xs block mb-1">
                        {tx("artist.linkLabelEmail")}
                      </span>
                      <span className="text-foreground/80 group-hover:text-primary transition-colors">music@music.113xa.live</span>
                    </a>
                    <a href="https://soundcloud.com/music113xa" target="_blank" rel="noopener noreferrer" className="block group">
                      <span className="text-muted-foreground text-xs block mb-1">
                        {tx("artist.linkLabelSoundCloud")}
                      </span>
                      <span className="text-foreground/80 group-hover:text-primary transition-colors">soundcloud.com/music113xa</span>
                    </a>
                    <a href="https://instagram.com/music.113xa" target="_blank" rel="noopener noreferrer" className="block group">
                      <span className="text-muted-foreground text-xs block mb-1">
                        {tx("artist.linkLabelInstagram")}
                      </span>
                      <span className="text-foreground/80 group-hover:text-primary transition-colors">@music.113xa</span>
                    </a>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Footer CTA */}
            <section>
              <motion.div
                className="border border-primary/30 bg-gradient-to-b from-primary/5 to-transparent p-10 md:p-14 text-center relative overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.1)_0%,_transparent_70%)]" />
                <h3 className="text-2xl md:text-4xl font-mono font-bold text-primary mb-4 relative z-10">
                  <GlitchText>{tx("artist.stayConnected")}</GlitchText>
                </h3>
                <p className="font-mono text-muted-foreground mb-8 max-w-md mx-auto text-sm relative z-10">
                  {tx("artist.newsletterDesc")}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center relative z-10">
                  <input
                    type="email"
                    placeholder={tx("artist.newsletterPlaceholder")}
                    className="w-full sm:w-64 px-5 py-3 border border-primary/30 bg-card/50 font-mono text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors"
                  />
                  <RawButton>{tx("artist.subscribe")}</RawButton>
                </div>
              </motion.div>
            </section>
          </div>
        </main>
      </div>
    </PageTransition>
  )
}
