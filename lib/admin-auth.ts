import crypto from "crypto"
import fs from "fs"
import path from "path"
import type { NextRequest } from "next/server"

/** HttpOnly cookie name for signed admin session */
export const ADMIN_SESSION_COOKIE = "admin_session"

const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7 // 7 days

const CONFIG_PATH = path.join(process.cwd(), "data", "admin-config.json")

interface AdminConfig {
  passwordHash?: string
}

function getSessionSecretForVerify(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET?.trim()
  if (s) return s
  if (process.env.NODE_ENV === "production") {
    return null
  }
  return "dev-only-insecure-admin-session-secret-change-me"
}

/** Throws if production and secret missing — use only when creating a session. */
function requireSessionSecret(): string {
  const s = getSessionSecretForVerify()
  if (!s) {
    throw new Error("ADMIN_SESSION_SECRET is required in production")
  }
  return s
}

export function sha256Hex(s: string): string {
  return crypto.createHash("sha256").update(s, "utf8").digest("hex")
}

function readAdminConfig(): AdminConfig {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, "utf8")
      return JSON.parse(raw) as AdminConfig
    }
  } catch {
    // ignore
  }
  return {}
}

function getStoredPasswordHash(): string | null {
  const cfg = readAdminConfig()
  if (cfg.passwordHash && /^[a-f0-9]{64}$/i.test(cfg.passwordHash)) {
    return cfg.passwordHash.toLowerCase()
  }
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim()
  if (envHash && /^[a-f0-9]{64}$/i.test(envHash)) {
    return envHash.toLowerCase()
  }
  return null
}

function getPlainPasswordFallback(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "password"
}

/** Verify password against file hash, env hash, or plain env / default. */
export function verifyPassword(plain: string): boolean {
  const hash = sha256Hex(plain)
  const stored = getStoredPasswordHash()
  if (stored) {
    return hash === stored
  }
  return plain === getPlainPasswordFallback()
}

/** Persist new password (SHA-256 hex) to data/admin-config.json */
export function setPasswordFromPlain(plain: string): void {
  const dir = path.dirname(CONFIG_PATH)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  const hash = sha256Hex(plain)
  const cfg: AdminConfig = { ...readAdminConfig(), passwordHash: hash }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf8")
}

function signPayload(payloadB64url: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64url).digest("base64url")
}

export function createSessionToken(): string {
  const secret = requireSessionSecret()
  const exp = Date.now() + SESSION_MAX_AGE_SEC * 1000
  const payload = Buffer.from(JSON.stringify({ v: 1, exp }), "utf8").toString(
    "base64url"
  )
  const sig = signPayload(payload, secret)
  return `${payload}.${sig}`
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getSessionSecretForVerify()
  if (!secret) return false
  if (!token || typeof token !== "string") return false
  const dot = token.indexOf(".")
  if (dot <= 0) return false
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  if (!payload || !sig) return false
  if (signPayload(payload, secret) !== sig) return false
  try {
    const json = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { v?: number; exp?: number }
    if (json.v !== 1 || typeof json.exp !== "number") return false
    if (Date.now() > json.exp) return false
    return true
  } catch {
    return false
  }
}

export function getSessionCookieFromRequest(request: NextRequest): string | undefined {
  return request.cookies.get(ADMIN_SESSION_COOKIE)?.value
}

export function isAdminAuthenticated(request: NextRequest): boolean {
  return verifySessionToken(getSessionCookieFromRequest(request))
}

export function adminSessionCookieOptions() {
  const secure = process.env.NODE_ENV === "production"
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  }
}

export function getAdminConfigPath(): string {
  return CONFIG_PATH
}
