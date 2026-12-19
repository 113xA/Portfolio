/**
 * Point clouds for the hero. Orbitals are sampled from the hydrogen probability
 * density |ψ|² by rejection sampling, so the picture is the real physics.
 */

export function rng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

type Density = (r: number, cosT: number, phi: number) => number

/** Radial and angular parts in units of the Bohr radius, constants dropped. */
export const orbitals: { id: string; label: string; box: number; density: Density }[] = [
  {
    id: '3dz2',
    label: '3d z²',
    box: 22,
    density: (r, c) => r ** 4 * Math.exp((-2 * r) / 3) * (3 * c * c - 1) ** 2,
  },
  {
    id: '4fz3',
    label: '4f z³',
    box: 34,
    density: (r, c) => r ** 6 * Math.exp(-r / 2) * (5 * c ** 3 - 3 * c) ** 2,
  },
  {
    id: '3dxy',
    label: '3d xy',
    box: 22,
    density: (r, c, p) => r ** 4 * Math.exp((-2 * r) / 3) * (1 - c * c) ** 2 * Math.sin(2 * p) ** 2,
  },
  {
    id: '2pz',
    label: '2p z',
    box: 13,
    density: (r, c) => r * r * Math.exp(-r) * c * c,
  },
]

/** Samples n points of an orbital, scaled so the cloud fits in a unit sphere. */
export function sampleOrbital(index: number, n: number, seed = 11): Float32Array {
  const { box, density } = orbitals[index]
  const rand = rng(seed + index * 101)
  const draw = () => {
    const x = rand() * 2 - 1
    const y = rand() * 2 - 1
    const z = rand() * 2 - 1
    const r = Math.hypot(x, y, z) * box
    const value = r < 1e-3 ? 0 : density(r, (z * box) / r, Math.atan2(y, x))
    return { x, y, z, value }
  }
  let max = 0
  for (let i = 0; i < 30000; i++) max = Math.max(max, draw().value)
  const out = new Float32Array(n * 3)
  let k = 0
  let guard = 0
  while (k < n && guard < n * 4000) {
    guard++
    const p = draw()
    if (rand() * max < p.value) {
      // z up on screen: the orbital's symmetry axis is vertical.
      out[k * 3] = p.x
      out[k * 3 + 1] = p.z
      out[k * 3 + 2] = p.y
      k++
    }
  }
  let extent = 0
  for (let i = 0; i < k * 3; i++) extent = Math.max(extent, Math.abs(out[i]))
  const scale = extent > 0 ? 1 / extent : 1
  for (let i = 0; i < k * 3; i++) out[i] *= scale
  return out
}

/**
 * Samples n points from text drawn on a canvas. Width is in scene units,
 * where the screen spans -aspect..aspect horizontally and -1..1 vertically.
 */
export function sampleText(lines: string[], n: number, opts: { font: string; weight: number; width: number; tracking?: number }): Float32Array {
  const W = 1600
  const H = 900
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const out = new Float32Array(n * 3)
  if (!ctx) return out
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const set = (size: number) => {
    ctx.font = `${opts.weight} ${size}px ${opts.font}`
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(opts.tracking ?? 0) * size}px`
  }
  set(400)
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width))
  const size = Math.min((400 * W * 0.96) / widest, (H / lines.length) * 0.92)
  set(size)
  lines.forEach((line, i) => ctx.fillText(line, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 0.92))
  const data = ctx.getImageData(0, 0, W, H).data
  const pts: number[] = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 140) pts.push(x, y)
  if (!pts.length) return out
  const rand = rng(5)
  const half = opts.width / 2
  for (let i = 0; i < n; i++) {
    const j = Math.floor((rand() * pts.length) / 2) * 2
    out[i * 3] = (pts[j] / W - 0.5) * 2 * half
    out[i * 3 + 1] = -(pts[j + 1] / H - 0.5) * 2 * half * (H / W)
    out[i * 3 + 2] = (rand() - 0.5) * 0.06
  }
  return out
}
