// Builds a plain static copy of the public pages into out/, for hosts
// without Node (FTP). No admin, no API, no proxy: the language redirect
// runs in the browser and Apache serves the pages through .htaccess.
// Usage: STATIC_EXPORT=1 pnpm build && node scripts/static-export.mjs
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const app = '.next/server/app'
const out = 'out'
const routes = ['', '/ingenieur', '/axiom', '/confidentialite', '/mentions-legales', '/merci', '/introuvable']
const pages = ['fr', 'en'].flatMap((l) => routes.map((r) => `${l}${r}`))

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

for (const page of pages) {
  const src = join(app, `${page}.html`)
  if (!existsSync(src)) throw new Error(`Missing prerendered page ${src}: run STATIC_EXPORT=1 pnpm build first`)
  const dest = join(out, page, 'index.html')
  mkdirSync(dirname(dest), { recursive: true })
  cpSync(src, dest)
}
cpSync(join(app, 'fr/introuvable.html'), join(out, '404.html'))
// Metadata routes: robots.txt, sitemap.xml and the web manifest.
for (const file of ['robots.txt', 'sitemap.xml', 'manifest.webmanifest']) cpSync(join(app, `${file}.body`), join(out, file))
cpSync('.next/static', join(out, '_next/static'), { recursive: true })
cpSync('public', out, { recursive: true })

writeFileSync(
  join(out, 'index.html'),
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Alexandre Verrechia</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light">
<script>var c=document.cookie.match(/(?:^|; )locale=(fr|en)/),z='',l;try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}if(c)l=c[1];else if(/^(Europe\/(Paris|Brussels|Luxembourg|Monaco)|Indian\/(Reunion|Mayotte|Antananarivo|Comoro)|America\/(Guadeloupe|Martinique|Cayenne|Miquelon|St_Barthelemy|Marigot|Port-au-Prince)|Pacific\/(Noumea|Tahiti|Marquesas|Gambier|Wallis)|Africa\/(Dakar|Abidjan|Douala|Kinshasa|Lubumbashi|Brazzaville|Porto-Novo|Ouagadougou|Bamako|Niamey|Lome|Libreville|Conakry|Ndjamena|Bangui|Djibouti))$/.test(z))l='fr';else if(z)l='en';else l=(navigator.language||'fr').slice(0,2)==='en'?'en':'fr';location.replace('/'+l)</script>
<noscript><meta http-equiv="refresh" content="0;url=/fr"></noscript></head>
<body style="font-family:sans-serif"><a href="/fr">Français</a> · <a href="/en">English</a></body></html>\n`,
)

writeFileSync(
  join(out, '.htaccess'),
  `Options -Indexes
DirectorySlash Off
DirectoryIndex index.html
ErrorDocument 404 /404.html

RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteRule ^(fr|en)/$ /$1 [L,R=301]
RewriteCond %{REQUEST_FILENAME}/index.html -f
RewriteRule ^(.+)$ $1/index.html [L]

<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "DENY"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  <FilesMatch "\\.(js|css|woff2|webp|svg|mp3)$">
    Header set Cache-Control "public, max-age=31536000"
  </FilesMatch>
</IfModule>
`,
)
console.log(`Static copy written to ${out}/`)
