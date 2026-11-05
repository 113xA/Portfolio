#!/usr/bin/env node
/**
 * Draws the still images of the point figures into public/figures/. Run it again
 * after changing lib/figures/math.mjs: npm run figures
 * These images are the no-JavaScript fallback and the share image.
 */
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { sampleOrbital } from "../lib/figures/math.mjs"

const out = path.join(process.cwd(), "public", "figures")
fs.mkdirSync(out, { recursive: true })

function render(size, count, [r, g, b], alpha) {
  const pixels = new Uint8ClampedArray(size * size * 4)
  const points = sampleOrbital(count)
  for (let i = 0; i < count; i++) {
    const x = Math.floor(((points[i * 2] + 1) / 2) * size)
    const y = Math.floor(((points[i * 2 + 1] + 1) / 2) * size)
    if (x < 0 || y < 0 || x >= size || y >= size) continue
    const p = (y * size + x) * 4
    pixels[p] = r
    pixels[p + 1] = g
    pixels[p + 2] = b
    pixels[p + 3] = Math.min(255, pixels[p + 3] + alpha)
  }
  return sharp(Buffer.from(pixels), { raw: { width: size, height: size, channels: 4 } })
}

await render(900, 26000, [236, 235, 230], 170).webp({ quality: 70, alphaQuality: 70 }).toFile(path.join(out, "orbital-dark.webp"))
await render(900, 26000, [32, 31, 28], 190).webp({ quality: 70, alphaQuality: 70 }).toFile(path.join(out, "orbital-light.webp"))
await render(630, 16000, [236, 235, 230], 190).png({ palette: true }).toFile(path.join(out, "orbital-share.png"))

for (const name of fs.readdirSync(out)) {
  console.log(name, `${Math.round(fs.statSync(path.join(out, name)).size / 1024)} KB`)
}
