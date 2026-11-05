import crypto from "node:crypto"

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
const PERIOD_SECONDS = 30

export function generateTotpSecret(): string {
  const bytes = crypto.randomBytes(20)
  let bits = ""
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0")
  let out = ""
  for (let i = 0; i + 5 <= bits.length; i += 5) out += BASE32[parseInt(bits.slice(i, i + 5), 2)]
  return out
}

function decodeBase32(value: string): Buffer {
  let bits = ""
  for (const char of value.toUpperCase().replace(/=+$/, "")) {
    const index = BASE32.indexOf(char)
    if (index < 0) throw new Error("Invalid base32")
    bits += index.toString(2).padStart(5, "0")
  }
  const bytes: number[] = []
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2))
  return Buffer.from(bytes)
}

export function totpCode(secret: string, step: number): string {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const hmac = crypto.createHmac("sha1", decodeBase32(secret)).update(counter).digest()
  const offset = hmac[hmac.length - 1] & 0xf
  const value = hmac.readUInt32BE(offset) & 0x7fffffff
  return String(value % 1_000_000).padStart(6, "0")
}

/**
 * Returns the matched time step (±1 step of clock drift), or null. Callers store it
 * so the same code can't be replayed.
 */
export function matchTotp(secret: string, code: string, lastStep: number, now = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null
  const current = Math.floor(now / 1000 / PERIOD_SECONDS)
  for (const step of [current, current - 1, current + 1]) {
    if (step <= lastStep) continue
    const expected = Buffer.from(totpCode(secret, step))
    if (crypto.timingSafeEqual(expected, Buffer.from(code))) return step
  }
  return null
}

export function totpUri(secret: string, label: string): string {
  const name = encodeURIComponent(label)
  return `otpauth://totp/${name}?secret=${secret}&issuer=${name}&algorithm=SHA1&digits=6&period=${PERIOD_SECONDS}`
}
