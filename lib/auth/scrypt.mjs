// Password hashing, shared by the app and scripts/set-admin-password.mjs.
import crypto from "node:crypto"

const N = 2 ** 15
const R = 8
const P = 1
const KEY_LENGTH = 32
const MAX_MEMORY = 128 * N * R * 2

export const MIN_PASSWORD_LENGTH = 12

function derive(password, salt, n, r, p, length) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, length, { N: n, r, p, maxmem: MAX_MEMORY }, (error, key) =>
      error ? reject(error) : resolve(key)
    )
  })
}

/** @param {string} password @returns {Promise<string>} */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16)
  const key = await derive(password.normalize("NFKC"), salt, N, R, P, KEY_LENGTH)
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join("$")
}

/** @param {string} password @param {string} stored @returns {Promise<boolean>} */
export async function verifyPassword(password, stored) {
  const [scheme, n, r, p, salt, expected] = stored.split("$")
  if (scheme !== "scrypt" || !salt || !expected) return false
  const expectedKey = Buffer.from(expected, "base64url")
  const key = await derive(
    password.normalize("NFKC"),
    Buffer.from(salt, "base64url"),
    Number(n),
    Number(r),
    Number(p),
    expectedKey.length
  )
  return crypto.timingSafeEqual(key, expectedKey)
}
