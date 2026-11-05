import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { hashPassword, verifyPassword } from "@/lib/auth/scrypt.mjs"
import { generateTotpSecret, matchTotp, totpCode } from "@/lib/auth/totp"
import { closeDb } from "@/lib/db"
import { checkPassword, isConfigured, setPassword } from "@/lib/auth/credentials"
import { clearAttempts, isBlocked, recordAttempt } from "@/lib/auth/rate-limit"
import { createSession, revokeAllSessions, revokeSession, validateSession } from "@/lib/auth/session"

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-test-"))

beforeAll(() => {
  process.env.PORTFOLIO_DATA_DIR = dir
})
afterAll(() => {
  closeDb()
  fs.rmSync(dir, { recursive: true, force: true })
})

describe("passwords", () => {
  it("verifies the right password only, with a unique salt each time", async () => {
    const first = await hashPassword("correct horse battery")
    const second = await hashPassword("correct horse battery")
    expect(first).not.toEqual(second)
    expect(await verifyPassword("correct horse battery", first)).toBe(true)
    expect(await verifyPassword("wrong", first)).toBe(false)
  })

  it("has no default: closed until a password is set, and short ones are refused", async () => {
    expect(isConfigured()).toBe(false)
    expect(await checkPassword("password")).toBe(false)
    await expect(setPassword("too-short")).rejects.toThrow()
    await setPassword("a long enough password")
    expect(isConfigured()).toBe(true)
    expect(await checkPassword("a long enough password")).toBe(true)
    expect(await checkPassword("password")).toBe(false)
  })
})

describe("two-step codes", () => {
  it("matches the RFC 6238 test vector", () => {
    const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ" // base32 of "12345678901234567890"
    expect(totpCode(secret, Math.floor(59 / 30))).toBe("287082")
  })

  it("accepts a current code and refuses to replay it", () => {
    const secret = generateTotpSecret()
    const now = 1_700_000_000_000
    const step = Math.floor(now / 1000 / 30)
    const code = totpCode(secret, step)
    expect(matchTotp(secret, code, 0, now)).toBe(step)
    expect(matchTotp(secret, code, step, now)).toBeNull()
    expect(matchTotp(secret, "000000x", 0, now)).toBeNull()
  })
})

describe("sessions", () => {
  it("rejects unknown tokens, revoked tokens and idle sessions", () => {
    const start = Date.now()
    const token = createSession("test", "1.1.1.1", start)
    expect(validateSession(token, start)).not.toBeNull()
    expect(validateSession("not-a-token", start)).toBeNull()
    expect(validateSession(token, start + 13 * 60 * 60 * 1000)).toBeNull()

    const other = createSession("test", "1.1.1.1", start)
    revokeSession(other)
    expect(validateSession(other, start)).toBeNull()

    const third = createSession("test", "1.1.1.1", start)
    revokeAllSessions()
    expect(validateSession(third, start)).toBeNull()
  })
})

describe("login lockout", () => {
  const rule = { max: 3, windowMs: 1000, blockMs: 5000 }

  it("blocks at the limit, then unblocks after the block expires", () => {
    const now = 1_000_000
    expect(recordAttempt("k", rule, now)).toBe(false)
    expect(recordAttempt("k", rule, now + 1)).toBe(false)
    expect(isBlocked("k", now + 1)).toBe(false)
    expect(recordAttempt("k", rule, now + 2)).toBe(true)
    expect(isBlocked("k", now + 3)).toBe(true)
    expect(isBlocked("k", now + 5003)).toBe(false)
    clearAttempts("k")
    expect(isBlocked("k", now + 3)).toBe(false)
  })
})
