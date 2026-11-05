import { describe, expect, it } from "vitest"
import {
  KICK_SECONDS,
  kickFrequency,
  kickWave,
  orbitalDensity,
  PACKET_PEAK,
  regression,
  sampleOrbital,
  wavePacket,
} from "@/lib/figures/math.mjs"

describe("orbital", () => {
  it("is zero on the nodal cones where 3cos²θ = 1", () => {
    const cos = 1 / Math.sqrt(3)
    const sin = Math.sqrt(1 - cos * cos)
    expect(orbitalDensity(10 * sin, 10 * cos)).toBeCloseTo(0, 8)
    expect(orbitalDensity(0, 10)).toBeGreaterThan(0)
  })

  it("draws the same points from the same seed, and all within the frame", () => {
    const first = sampleOrbital(500, 7)
    expect(Array.from(first)).toEqual(Array.from(sampleOrbital(500, 7)))
    expect(Array.from(first)).not.toEqual(Array.from(sampleOrbital(500, 8)))
    expect(first.every((value) => Math.abs(value) <= 1)).toBe(true)
  })

  it("places fewer points near the nodal cones than along the axis", () => {
    const points = sampleOrbital(8000)
    let onAxis = 0
    let nearNode = 0
    for (let i = 0; i < 8000; i++) {
      const angle = Math.abs(Math.atan2(points[i * 2], Math.abs(points[i * 2 + 1])))
      if (angle < 0.15) onAxis++
      if (Math.abs(angle - Math.acos(1 / Math.sqrt(3))) < 0.15) nearNode++
    }
    expect(onAxis).toBeGreaterThan(nearNode * 3)
  })
})

describe("wave packet", () => {
  const integral = (values: Float64Array) => values.reduce((sum, value) => sum + value, 0) / (values.length - 1)

  it("stays normalized over time, as a unitary evolution must", () => {
    for (const t of [0, 0.005, 0.02]) {
      expect(integral(wavePacket(t, 800).density)).toBeCloseTo(1, 2)
    }
  })

  it("starts as the expected Gaussian and vanishes at the walls", () => {
    const { density } = wavePacket(0, 801)
    expect(density[200]).toBeCloseTo(PACKET_PEAK, 1)
    expect(density[0]).toBeCloseTo(0, 8)
    expect(density[800]).toBeCloseTo(0, 8)
  })

  it("moves to the right at first", () => {
    const peakAt = (t: number) => {
      const { density } = wavePacket(t, 400)
      return density.indexOf(Math.max(...density))
    }
    expect(peakAt(0.005)).toBeGreaterThan(peakAt(0))
  })
})

describe("regression", () => {
  it("finds a fit close to the line the synthetic points came from", () => {
    const { slope, intercept, r2 } = regression()
    expect(slope).toBeGreaterThan(0.35)
    expect(slope).toBeLessThan(0.7)
    expect(intercept).toBeGreaterThan(0.12)
    expect(intercept).toBeLessThan(0.32)
    expect(r2).toBeGreaterThan(0.5)
    expect(r2).toBeLessThanOrEqual(1)
  })
})

describe("kick", () => {
  it("sweeps downward and stays within full scale", () => {
    expect(kickFrequency(0)).toBeGreaterThan(kickFrequency(0.05))
    expect(kickFrequency(0.05)).toBeGreaterThan(kickFrequency(KICK_SECONDS))
    expect(kickFrequency(KICK_SECONDS)).toBeGreaterThan(48)
    expect(kickWave(400).every((value) => Math.abs(value) <= 1)).toBe(true)
  })
})
