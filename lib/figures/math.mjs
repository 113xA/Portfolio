// The computations behind the site's figures. Shared by the pages, the browser and
// scripts/generate-figures.mjs, so every figure comes from the same equations.

/** Seeded random numbers, so a figure looks the same on every visit. */
export function rng(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Orbital: hydrogen n=3, l=2, m=0, in the xz plane, lengths in Bohr radii. */

/** |ψ₃,₂,₀|², up to a constant. Zero on the nodal cones where 3cos²θ = 1. */
export function orbitalDensity(x, z) {
  const r = Math.hypot(x, z) || 1e-9
  const cos = z / r
  const psi = r * r * Math.exp(-r / 3) * (3 * cos * cos - 1)
  return psi * psi
}

const ORBITAL_EXTENT = 32

/** Rejection-samples the density. Returns x, y pairs in the range -1 to 1, y pointing down. */
export function sampleOrbital(count, seed = 7) {
  const random = rng(seed)
  const half = ORBITAL_EXTENT / 2
  let peak = 0
  for (let i = 0; i < 4000; i++) {
    peak = Math.max(peak, orbitalDensity((random() - 0.5) * ORBITAL_EXTENT, (random() - 0.5) * ORBITAL_EXTENT))
  }
  const points = new Float32Array(count * 2)
  let n = 0
  for (let tries = 0; n < count && tries < count * 200; tries++) {
    const x = (random() - 0.5) * ORBITAL_EXTENT
    const z = (random() - 0.5) * ORBITAL_EXTENT
    if (random() * peak < orbitalDensity(x, z)) {
      points[n * 2] = x / half
      points[n * 2 + 1] = -z / half
      n++
    }
  }
  return points
}

/* Wave packet: a Gaussian in a box of width 1, expanded on the box's eigenstates (ħ = m = 1). */

const MODES = 60
const SIGMA = 0.05
const X0 = 0.25
const K0 = 60

let packetCoefficients = null

function coefficients() {
  if (packetCoefficients) return packetCoefficients
  const re = new Float64Array(MODES)
  const im = new Float64Array(MODES)
  const steps = 400
  const norm = Math.pow(2 * Math.PI * SIGMA * SIGMA, -0.25)
  for (let n = 1; n <= MODES; n++) {
    let a = 0
    let b = 0
    for (let i = 0; i < steps; i++) {
      const x = (i + 0.5) / steps
      const envelope = norm * Math.exp(-((x - X0) ** 2) / (4 * SIGMA * SIGMA))
      const mode = Math.SQRT2 * Math.sin(n * Math.PI * x)
      a += (envelope * Math.cos(K0 * x) * mode) / steps
      b += (envelope * Math.sin(K0 * x) * mode) / steps
    }
    re[n - 1] = a
    im[n - 1] = b
  }
  packetCoefficients = { re, im }
  return packetCoefficients
}

/** Time for the packet to cross the box and come back. */
export const PACKET_PERIOD = 2 / K0

/** Density and real part of ψ at `samples` points across the box, at time t. */
export function wavePacket(t, samples = 240) {
  const { re, im } = coefficients()
  const density = new Float64Array(samples)
  const real = new Float64Array(samples)
  const cosT = new Float64Array(MODES)
  const sinT = new Float64Array(MODES)
  for (let n = 1; n <= MODES; n++) {
    const energy = (n * n * Math.PI * Math.PI) / 2
    cosT[n - 1] = re[n - 1] * Math.cos(energy * t) + im[n - 1] * Math.sin(energy * t)
    sinT[n - 1] = im[n - 1] * Math.cos(energy * t) - re[n - 1] * Math.sin(energy * t)
  }
  for (let i = 0; i < samples; i++) {
    const x = i / (samples - 1)
    let a = 0
    let b = 0
    for (let n = 1; n <= MODES; n++) {
      const mode = Math.SQRT2 * Math.sin(n * Math.PI * x)
      a += cosT[n - 1] * mode
      b += sinT[n - 1] * mode
    }
    density[i] = a * a + b * b
    real[i] = a
  }
  return { density, real }
}

/** Peak of |ψ|² at t = 0, used to scale the plot. */
export const PACKET_PEAK = 1 / (SIGMA * Math.sqrt(2 * Math.PI))

/* Regression: ordinary least squares on synthetic points. */

export function regression(count = 40, seed = 11) {
  const random = rng(seed)
  const points = []
  for (let i = 0; i < count; i++) {
    const x = 0.04 + 0.92 * random()
    const noise = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    points.push({ x, y: 0.22 + 0.52 * x + 0.075 * noise })
  }
  const meanX = points.reduce((sum, p) => sum + p.x, 0) / count
  const meanY = points.reduce((sum, p) => sum + p.y, 0) / count
  let sxy = 0
  let sxx = 0
  let total = 0
  for (const p of points) {
    sxy += (p.x - meanX) * (p.y - meanY)
    sxx += (p.x - meanX) ** 2
    total += (p.y - meanY) ** 2
  }
  const slope = sxy / sxx
  const intercept = meanY - slope * meanX
  let residual = 0
  for (const p of points) residual += (p.y - (intercept + slope * p.x)) ** 2
  return { points, slope, intercept, r2: 1 - residual / total }
}

/* Kick: a falling frequency sweep, then soft clipping, as in rawstyle. */

export const KICK_SECONDS = 0.42

/** Instantaneous frequency in Hz at time t in seconds. */
export function kickFrequency(t) {
  return 48 + 420 * Math.exp(-38 * t)
}

/** The waveform as `samples` values between -1 and 1. */
export function kickWave(samples) {
  const out = new Float64Array(samples)
  const fine = samples * 8
  const dt = KICK_SECONDS / fine
  let phase = 0
  for (let i = 0; i < fine; i++) {
    const t = i * dt
    phase += 2 * Math.PI * kickFrequency(t) * dt
    if (i % 8 === 0) {
      const amplitude = Math.exp(-5.2 * t)
      out[i / 8] = Math.tanh(Math.sin(phase) * amplitude * 6) / Math.tanh(6)
    }
  }
  return out
}

/** SVG path through evenly spaced values, with coordinates kept short. */
export function linePath(values, map) {
  let d = ""
  for (let i = 0; i < values.length; i++) {
    const [x, y] = map(values[i], i)
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
}
