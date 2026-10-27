/**
 * Produces `out/` for classic static hosting (upload via FTP).
 * Temporarily moves `app/api` because Route Handlers cannot be static-exported.
 * Contact form, CMS API, Spotify proxy, and admin APIs will not exist on that host.
 */
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { spawnSync } from "child_process"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const apiDir = path.join(root, "app", "api")
const apiBackup = path.join(root, "app", "_api_static_export_backup")

function main() {
  if (!fs.existsSync(apiDir)) {
    console.error("Expected folder app/api — nothing to relocate.")
    process.exit(1)
  }
  if (fs.existsSync(apiBackup)) {
    console.error(
      "Found stale app/_api_static_export_backup. Remove it manually and retry."
    )
    process.exit(1)
  }

  console.log("Relocating app/api for static export…")
  fs.renameSync(apiDir, apiBackup)
  let exitCode = 0
  try {
    const env = {
      ...process.env,
      DEPLOY_TARGET: "static",
    }
    const r = spawnSync("npm", ["run", "build"], {
      stdio: "inherit",
      shell: true,
      cwd: root,
      env,
    })
    exitCode = r.status ?? 1
    if (exitCode === 0) {
      console.log(
        "\nDone. Upload the contents of the `out/` folder to your site root (e.g. public_html)."
      )
      console.log(
        "Set NEXT_PUBLIC_SITE_URL=https://your-domain.com before this script so URLs in sitemap/OG are correct."
      )
    }
  } finally {
    if (fs.existsSync(apiBackup)) {
      fs.renameSync(apiBackup, apiDir)
      console.log("Restored app/api.")
    }
  }
  process.exit(exitCode)
}

main()
