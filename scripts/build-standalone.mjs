/**
 * Production bundle for Node.js: `.next/standalone` plus static assets.
 * Upload `.next/standalone/` and run `node server.js`. See the README.
 */
import fs from "fs"
import { spawnSync } from "child_process"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")

const env = {
  ...process.env,
  DEPLOY_TARGET: "standalone",
}

const r = spawnSync("npm", ["run", "build"], {
  stdio: "inherit",
  shell: true,
  cwd: root,
  env,
})

if (r.status !== 0) {
  process.exit(r.status ?? 1)
}

const staticSrc = path.join(root, ".next", "static")
const staticDest = path.join(root, ".next", "standalone", ".next", "static")
const publicSrc = path.join(root, "public")
const publicDest = path.join(root, ".next", "standalone", "public")

function copyTree(src, dest) {
  if (!fs.existsSync(src)) {
    console.error(`Missing ${src}; build may have failed.`)
    process.exit(1)
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true })
  }
  fs.cpSync(src, dest, { recursive: true })
}

copyTree(staticSrc, staticDest)
copyTree(publicSrc, publicDest)
// Command-line tools run on the server: password setup and backups.
for (const file of ["scripts/set-admin-password.mjs", "scripts/backup.mjs", "lib/db-schema.mjs", "lib/auth/scrypt.mjs"]) {
  const dest = path.join(root, ".next", "standalone", file)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(path.join(root, file), dest)
}

console.log(
  "\nStandalone bundle ready in .next/standalone/. See the README for deployment."
)

process.exit(0)
