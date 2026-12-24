// Makes the public site from site/: nothing is loaded from another server until a visitor asks for it (three.js and the fonts are copied in; Spotify's player loads on a click),
// page head for search engines and shared links, 404 page, and the redirects from the old addresses for Vercel and for Apache.
// usage: node tools/build_public.mjs <folder with the unpacked npm packages> <output folder>
import {readFile, writeFile, mkdir, cp, readdir} from 'node:fs/promises'; import {createHash} from 'node:crypto'; import {join} from 'node:path';
import {CHAPTERS} from '../site/content.js';
const [, , vendor, out] = process.argv, HOME = 'https://113xa.net/', pick = async s => join(vendor, (await readdir(vendor)).find(f => f.startsWith('x-' + s)), 'package');
const three = await pick('three'), sans = await pick('fontsource-ibm-plex-sans'), mono = await pick('fontsource-ibm-plex-mono');
for (const d of ['lib', 'fonts', 'assets']) await mkdir(join(out, d), {recursive: true});

// the page itself
for (const f of await readdir('site')) if (/^[^_].*\.(js|css)$/.test(f)) await cp(join('site', f), join(out, f));
const DATA = ['device', 'mask'];      // 3D data: ends in .bin here, because an FTP program sends .txt as text and damages it
for (const f of await readdir('site/assets')) await cp(join('site/assets', f), join(out, 'assets', DATA.includes(f.replace('.txt', '')) ? f.replace('.txt', '.bin') : f));
{ const f = join(out, 'device.js'); let s = await readFile(f, 'utf8'); for (const d of DATA) { if (!s.includes(d + '.txt')) throw new Error(d + '.txt is not named in device.js'); s = s.replaceAll(d + '.txt', d + '.bin'); } await writeFile(f, s); }
await cp('tools/public', out, {recursive: true});
await cp(join(three, 'build/three.module.min.js'), join(out, 'lib/three.module.min.js')); await cp(join(three, 'LICENSE'), join(out, 'lib/three.LICENSE.txt'));
for (const f of ['RectAreaLightUniformsLib.js', 'RectAreaLightTexturesLib.js']) await cp(join(three, 'examples/jsm/lights', f), join(out, 'lib/lights', f));

// the fonts, latin and extended latin (for names such as Sławek)
const RANGE = {latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', 'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'};
let faces = ''; for (const [dir, slug, name, weights] of [[sans, 'ibm-plex-sans', 'IBM Plex Sans', [400, 500, 600, 700]], [mono, 'ibm-plex-mono', 'IBM Plex Mono', [400, 500, 600]]]) {
  await cp(join(dir, 'LICENSE'), join(out, `fonts/${slug}.LICENSE.txt`));
  for (const w of weights) for (const set in RANGE) { const f = `${slug}-${set}-${w}-normal.woff2`; await cp(join(dir, 'files', f), join(out, 'fonts', f)); faces += `@font-face{font-family:"${name}";font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2");unicode-range:${RANGE[set]}}\n`; }
}
await writeFile(join(out, 'fonts.css'), faces);

// the head
const DESC = 'Engineering student in Liège. Code projects, studies, rawstyle as Axiom, and the technical side of Unifestival, inside a 3D device that opens as you scroll.';
let h = await readFile('site/index.html', 'utf8'); const swap = (a, b) => { if (!(a instanceof RegExp ? a.test(h) : h.includes(a))) throw new Error('not found: ' + a); h = h.replace(a, b); };
swap(/<meta name="claude:search"[^>]*>\n/, `<meta name="description" content="${DESC}">
<link rel="canonical" href="${HOME}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="Alexandre Verrechia">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="${HOME}">
<meta property="og:image" content="${HOME}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`);
swap(/<link rel="icon" type="image\/svg\+xml" href="data:[^>]*>\n/, '');      // the test page carries its icon in itself
swap(/<script type="importmap">.*<\/script>/, '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js","three/addons/":"./lib/"}}</script>');
swap(/<link rel="preconnect"[^>]*>\n<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https:[^>]*>/, '<link rel="preload" href="fonts/ibm-plex-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="fonts.css">');
swap(/<noscript>.*<\/noscript>/, '<noscript><p>Alexandre Verrechia. Engineering student in Liège. I write software, run the technical side of a festival and make rawstyle as Axiom. This page needs JavaScript. <a href="https://github.com/113xA">GitHub</a> · <a href="https://www.linkedin.com/in/alexverr/">LinkedIn</a></p></noscript>');
if (/https?:\/\/(cdn|fonts)\./.test(h)) throw new Error('the page still loads something from another server');
swap('<html lang="en">', '<html lang="en" data-paths>');      // tells site.js that every chapter has an address of its own
await writeFile(join(out, 'index.html'), h);

// one page per chapter: the same page, with its own title, text and picture for shared links and search engines
const SLUGS = CHAPTERS.map(c => c.slug), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
for (const c of CHAPTERS) {
  const title = `${c.name.en} · Alexandre Verrechia`, page = h.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`).replace('og:title" content="Alexandre Verrechia"', `og:title" content="${title}"`).replaceAll(DESC, esc(c.intro.en)).replaceAll(`"${HOME}"`, `"${HOME}${c.slug}"`).replace('share.jpg', `share-${c.slug}.jpg`);
  await writeFile(join(out, c.slug + '.html'), page);
}
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...SLUGS].map(s => `<url><loc>${HOME}${s}</loc></url>`).join('')}</urlset>\n`);

// what the browser may load: only this site, and the two small scripts of the page itself, named by their fingerprint
const sums = [...h.matchAll(/<script(?: type="importmap")?>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
const CSP = `default-src 'self'; script-src 'self' ${sums}; frame-src https://open.spotify.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data: https://113xa.net; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
const HEAD = {'Content-Security-Policy': CSP, 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'};

// old address -> place on the new page
const OLD = {axiom: '/axiom', ingenieur: '/studies', engineer: '/studies', projects: '/code', projets: '/code', contact: '/#contact'}, to = (path, l) => path.includes('#') ? path.replace('#', `?lang=${l}#`) : `${path}?lang=${l}`;
const redirects = [], rules = []; for (const l of ['fr', 'en']) { for (const k in OLD) { redirects.push({source: `/${l}/${k}`, destination: to(OLD[k], l), permanent: false}); rules.push(`RewriteRule ^${l}/${k}/?$ ${to(OLD[k], l)} [L,NE,R=302]`); } redirects.push({source: `/${l}/:rest*`, destination: `/?lang=${l}`, permanent: false}); rules.push(`RewriteRule ^${l}(/.*)?$ /?lang=${l} [L,R=302]`); }
for (const [k, to] of [['parcours', 'studies'], ['frog-tech', 'code'], ['figures', '']]) { redirects.push({source: `/${k}`, destination: `/${to}`, permanent: false}); rules.push(`RewriteRule ^${k}(/.*)?$ /${to} [L,NE,R=302]`); }
rules.push('# the chapters have a page each: /axiom is axiom.html', `RewriteRule ^(${SLUGS.join('|')})/.*$ /$1 [L,R=302]`, `RewriteRule ^(${SLUGS.join('|')})$ /$1.html [L]`);
rules.push('# only the contact script answers under api/ (apache/api/contact.php, to be uploaded to www/api/)', 'RewriteCond %{REQUEST_URI} !^/api/contact\\.php$', 'RewriteRule ^api(/|$) - [G,L]');
const LONG = 'public, max-age=31536000, immutable', entries = o => Object.entries(o).map(([key, value]) => ({key, value}));
await writeFile('vercel.json', JSON.stringify({$schema: 'https://openapi.vercel.sh/vercel.json', framework: null, installCommand: '', buildCommand: '', outputDirectory: 'public', cleanUrls: true, trailingSlash: false, redirects, headers: [{source: '/(.*)', headers: entries(HEAD)}, {source: '/(assets|fonts|lib)/(.*)', headers: entries({'Cache-Control': LONG})}]}, null, 2) + '\n');
await writeFile('apache/.htaccess', `Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html
AddType application/javascript .js
AddType font/woff2 .woff2
AddType image/webp .webp
AddType audio/mpeg .mp3

RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
# addresses of the site before December 2026
${rules.join('\n')}

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/plain application/javascript image/svg+xml
</IfModule>
<IfModule mod_headers.c>
${Object.entries(HEAD).map(([k, v]) => `  Header always set ${k} "${v}"`).join('\n')}
  <FilesMatch "\\.(html|js|css)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  <FilesMatch "\\.(woff2|webp|jpg|svg|mp3|txt|bin)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
</IfModule>
`);
console.log('public site written to', out);
