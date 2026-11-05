import { getDb } from "@/lib/db"
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "./scrypt.mjs"
import { matchTotp } from "./totp"

type Row = {
  password_hash: string
  totp_secret: string | null
  totp_enabled: number
  totp_last_step: number
}

function read(): Row | undefined {
  return getDb().prepare("SELECT * FROM admin_credentials WHERE id = 1").get() as Row | undefined
}

/** The admin stays closed until a password is set from the server's command line. */
export function isConfigured(): boolean {
  return Boolean(read())
}

export function totpEnabled(): boolean {
  return Boolean(read()?.totp_enabled)
}

export async function checkPassword(password: string): Promise<boolean> {
  const row = read()
  if (!row) return false
  return verifyPassword(password, row.password_hash)
}

/** Validates the code and burns its time step, so one code works only once. */
export function checkTotp(code: string, secretOverride?: string): boolean {
  const row = read()
  const secret = secretOverride ?? row?.totp_secret
  if (!row || !secret) return false
  const step = matchTotp(secret, code, row.totp_last_step)
  if (step === null) return false
  getDb().prepare("UPDATE admin_credentials SET totp_last_step = ? WHERE id = 1").run(step)
  return true
}

export async function setPassword(password: string): Promise<void> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  }
  const hash = await hashPassword(password)
  getDb()
    .prepare(
      `INSERT INTO admin_credentials (id, password_hash, updated_at) VALUES (1, ?, ?)
       ON CONFLICT (id) DO UPDATE SET password_hash = excluded.password_hash, updated_at = excluded.updated_at`
    )
    .run(hash, Date.now())
}

export function enableTotp(secret: string): void {
  getDb().prepare("UPDATE admin_credentials SET totp_secret = ?, totp_enabled = 1 WHERE id = 1").run(secret)
}

export function disableTotp(): void {
  getDb().prepare("UPDATE admin_credentials SET totp_secret = NULL, totp_enabled = 0 WHERE id = 1").run()
}
