#!/usr/bin/env node
/**
 * Sets the admin password. The only way to open /admin for the first time.
 * Run on the server: npm run admin:set-password
 * The password is read from the terminal (hidden) or stdin, never from arguments,
 * so it doesn't end up in shell history.
 */
import fs from "node:fs"
import path from "node:path"
import readline from "node:readline"
import Database from "better-sqlite3"
import { migrate } from "../lib/db-schema.mjs"
import { hashPassword, MIN_PASSWORD_LENGTH } from "../lib/auth/scrypt.mjs"

function ask(prompt) {
  if (!process.stdin.isTTY) {
    return new Promise((resolve) => {
      let input = ""
      process.stdin.on("data", (chunk) => (input += chunk))
      process.stdin.on("end", () => resolve(input.split(/\r?\n/)[0]))
    })
  }
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    rl._writeToOutput = (text) => {
      if (text.includes(prompt)) rl.output.write(prompt)
    }
    rl.question(prompt, (answer) => {
      rl.close()
      process.stdout.write("\n")
      resolve(answer)
    })
  })
}

const password = await ask("New admin password: ")
if (password.length < MIN_PASSWORD_LENGTH) {
  console.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
  process.exit(1)
}
if (process.stdin.isTTY && (await ask("Repeat password: ")) !== password) {
  console.error("Passwords don't match.")
  process.exit(1)
}

const dir = process.env.PORTFOLIO_DATA_DIR || path.join(process.cwd(), "data")
fs.mkdirSync(dir, { recursive: true })
const file = path.join(dir, "portfolio.sqlite")
const db = new Database(file)
db.pragma("journal_mode = WAL")
migrate(db, file)

const hash = await hashPassword(password)
db.transaction(() => {
  db.prepare(
    `INSERT INTO admin_credentials (id, password_hash, updated_at) VALUES (1, ?, ?)
     ON CONFLICT (id) DO UPDATE SET password_hash = excluded.password_hash, updated_at = excluded.updated_at`
  ).run(hash, Date.now())
  db.prepare("DELETE FROM admin_sessions").run()
  db.prepare("INSERT INTO audit_log (at, action, detail) VALUES (?, ?, ?)").run(
    Date.now(),
    "password.set",
    "command line"
  )
})()
db.close()
console.log("Password saved. All admin sessions were signed out.")
