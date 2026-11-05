# Alexandre Verrechia: portfolio

My site: engineering studies, Frog Tech and my music as Axiom, in English and French.
Built with Next.js, TypeScript and SQLite. All content is edited in the admin at `/admin`.

## Development

```bash
npm install
npm run admin:set-password
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit tests (auth, sessions, lockout, content) |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Runs TypeScript |
| `npm run build:standalone` | Builds the production bundle |
| `npm run admin:set-password` | Sets the admin password |
| `npm run backup` | Backs up the database and uploads |
| `npm run figures` | Redraws the still images of the figures |

## How it's organised

- `content/schema.ts` describes every editable document. The admin forms and validation are generated from it, so adding a field here makes it editable.
- `content/defaults.ts` holds the starting content, shown until a document is published.
- `content/types.ts` gives pages the typed shape of each document.
- `app/[locale]/` holds the public pages. English is served at `/` and French at `/fr`; the rewrite is in `next.config.mjs`.
- `proxy.ts` adds the language, the section colours and the CSP nonce to each request.
- `app/admin/` and `components/admin/` hold the admin.
- `lib/auth/` covers passwords, sessions, two-step login and rate limits.
- `lib/cms/` covers content storage and media.
- `lib/seo/` covers metadata and structured data.
- `lib/figures/math.mjs` computes the numbered figures, and `components/figures/` draws them. Captions are edited in the admin.

The display font in `app/fonts/` and `public/figures/` is a single cut of Newsreader, under the SIL Open Font License.

Pages render per request, so a published edit is live immediately with no rebuild.

## Deploying to a VPS

Requires Node 22 or newer. Build on a machine with the same OS and CPU architecture as the server, because `better-sqlite3` and `sharp` are native modules.

```bash
NEXT_PUBLIC_SITE_URL=https://example.com npm run build:standalone
rsync -a --delete .next/standalone/ user@server:/opt/portfolio/
```

Set `NEXT_PUBLIC_SITE_URL` at build time and in the server's environment.

### Environment

Copy `.env.example` to `/etc/portfolio.env` on the server and fill it in. Keep `PORTFOLIO_DATA_DIR` outside the release folder, or the next deploy will delete your content.

### Service

`/etc/systemd/system/portfolio.service`:

```ini
[Unit]
Description=Portfolio
After=network.target

[Service]
WorkingDirectory=/opt/portfolio
EnvironmentFile=/etc/portfolio.env
Environment=NODE_ENV=production HOSTNAME=127.0.0.1 PORT=3000
ExecStart=/usr/bin/node server.js
Restart=on-failure
User=portfolio

[Install]
WantedBy=multi-user.target
```

Run a single instance: SQLite is the only store, and rate limits live in it.

### Reverse proxy and HTTPS

The app must listen on `127.0.0.1` only, behind a proxy that sets the client address. Login limits rely on `X-Real-IP`, so if the app were directly reachable, a client could fake it.

```nginx
server {
  listen 443 ssl http2;
  server_name example.com;
  # ssl_certificate lines from certbot

  client_max_body_size 30m;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-Proto https;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
  }
}
```

The site must run over HTTPS: the admin session cookie is `Secure` and HSTS is on.

### First run

```bash
cd /opt/portfolio
set -a; . /etc/portfolio.env; set +a
node scripts/set-admin-password.mjs
```

`/admin` stays closed until this has run. Use the same command if you ever lose the password; it also signs out every device.

### Backups

Add this to the `portfolio` user's crontab to back up nightly and keep the last 14 copies:

```cron
0 3 * * * cd /opt/portfolio && set -a && . /etc/portfolio.env && BACKUP_DIR=/var/backups/portfolio node scripts/backup.mjs
```

Copy backups off the server as well. To restore, stop the service and put `portfolio.sqlite` and `uploads/` back in `PORTFOLIO_DATA_DIR`. The admin's Security page also exports and imports all content as JSON.

## After launch

1. Add the site to Google Search Console and submit `/sitemap.xml`.
2. Check a page with Google's Rich Results Test.
