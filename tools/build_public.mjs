// Makes the public site from site/: nothing is loaded from another server until a visitor asks for it (three.js and the fonts are copied in; Spotify's player loads on a click),
// page head for search engines and shared links, 404 page, and the redirects from the old addresses for Vercel and for Apache.
// usage: node tools/build_public.mjs <folder with the unpacked npm packages> <output folder>
import {readFile, writeFile, mkdir, cp, readdir} from 'node:fs/promises'; import {createHash} from 'node:crypto'; import {join} from 'node:path';
import {CHAPTERS, UI, LINKS, CV} from '../site/content.js'; import {execFileSync} from 'node:child_process';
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

// One fingerprint for all scripts and styles takes the place of the numbers after ?v= : browsers may keep them for a year, and every change gives them all a new address.
const OWN = (await readdir('site')).filter(f => /^[^_].*\.(js|css)$/.test(f)).sort(), TAG = createHash('sha256'); for (const f of [...OWN, 'fonts.css']) TAG.update(await readFile(join(out, f)));
const tag = TAG.digest('hex').slice(0, 10), stamp = s => s.replace(/(\.(?:js|css))\?v=\d+/g, `$1?v=${tag}`);
for (const f of OWN) await writeFile(join(out, f), stamp(await readFile(join(out, f), 'utf8')));
// The scripts the first view needs are named in the head, so that the browser does not find them one after the other.
const need = new Set(), dig = async f => { if (need.has(f)) return; need.add(f); for (const m of (await readFile(join(out, f), 'utf8')).matchAll(/^import [^;]*?from ['"]\.\/([\w-]+\.js)\?v=/gm)) await dig(m[1]); }; await dig('site.js'); await dig('device.js');
const AHEAD = [...['lib/three.module.min.js'], ...[...need].map(f => `${f}?v=${tag}`)].map(f => `<link rel="modulepreload" href="${f}">`).join('\n');

// the head
const DESC = 'Engineering student in Liège. Code projects, studies, rawstyle as Axiom, and the technical side of Unifestival, inside a 3D device that opens as you scroll.';
let h = stamp(await readFile('site/index.html', 'utf8')); const swap = (a, b) => { if (!(a instanceof RegExp ? a.test(h) : h.includes(a))) throw new Error('not found: ' + a); h = h.replace(a, b); };
swap(/<meta name="claude:search"[^>]*>\n/, `<meta name="description" content="${DESC}">
<link rel="canonical" href="${HOME}">
<!--languages-->
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Alexandre Verrechia">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="${HOME}">
<meta property="og:locale" content="en_GB">
<meta property="og:image" content="${HOME}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`);
swap(/<link rel="icon" type="image\/svg\+xml" href="data:[^>]*>\n/, '');      // the test page carries its icon in itself
swap(/<script type="importmap">.*<\/script>/, '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js","three/addons/":"./lib/"}}</script>\n' + AHEAD);
swap(/<link rel="preconnect"[^>]*>\n<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https:[^>]*>/, '<link rel="preload" href="fonts/ibm-plex-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="fonts.css?v=' + tag + '">');
swap(/<noscript>.*<\/noscript>/, '<noscript><style>#load,#gl,#bar,#keys,#back{display:none}main{pointer-events:auto}</style></noscript>');
if (/https?:\/\/(cdn|fonts)\./.test(h)) throw new Error('the page still loads something from another server');
swap('<html lang="en">', '<html lang="en" data-paths>');      // tells site.js that every chapter has an address of its own
// The texts of every page, in the page itself: site.js replaces them when it starts. They are for search engines, AI assistants and visitors without JavaScript.
const SLUGS = CHAPTERS.map(c => c.slug), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const both = v => v && typeof v === 'object' && 'en' in v && 'fr' in v, says = v => both(v) || typeof v === 'string' && !/^(assets\/|https?:)/.test(v);
function words(v, l) {
  const t = x => esc(both(x) ? x[l] : x); if (!v || typeof v !== 'object') return ''; if (both(v)) return `<p>${t(v)}</p>\n`;
  if (Array.isArray(v)) {
    if (v.length === 3 && both(v[0]) && /^https:/.test(v[2])) return `<p>${t(v[0])} <a href="${esc(v[2])}">${t(v[1])}</a></p>\n`;
    if (says(v[0]) && /^https:/.test(v[1])) return `<p><a href="${esc(v[1])}">${t(v[0])}</a></p>\n`;
    if (v.length === 2 && v.every(says)) return `<p><strong>${t(v[0])}</strong>: ${t(v[1])}</p>\n`;
    return typeof v[0] === 'string' ? '' : v.map(x => words(x, l)).join('');
  }
  const head = v.h ? `<h2>${[v.when, v.h].filter(Boolean).map(t).join(' · ')}${v.m && says(v.m) && t(v.m) ? ` (${t(v.m)})` : ''}</h2>\n` : '';
  return head + Object.entries(v).filter(([k]) => !['h', 'when', 'm', 'alt', 'name', 'short', 'intro', 'book', 'focus'].includes(k)).map(([k, x]) => k === 'a' && typeof x === 'string' ? `<p><a href="${esc(x)}">${t(v.h || x)}</a></p>\n` : words(x, l)).join('');
}
const at = (slug, l) => slug ? slug + (l === 'fr' ? '-fr' : '') : l === 'fr' ? 'fr' : '', DESCS = {en: DESC, fr: 'Étudiant ingénieur à Liège. Projets de code, études, rawstyle sous le nom d’Axiom et technique de l’Unifestival, dans un appareil 3D qui s’ouvre quand on défile.'};
const ME = {'@type': 'Person', '@id': HOME + '#me', name: UI.h1, alternateName: 'Axiom', url: HOME, affiliation: {'@type': 'CollegeOrUniversity', name: 'University of Liège'}, sameAs: LINKS.map(x => x[1]).filter(x => x.startsWith('https:'))};
for (const l of ['en', 'fr']) for (const c of [null, ...CHAPTERS]) {
  const slug = c ? c.slug : '', title = c ? `${c.name[l]} · ${UI.h1}` : UI.h1, desc = c ? c.intro[l] : DESCS[l], url = HOME + at(slug, l);
  const menu = `<nav><ul>\n${[null, ...CHAPTERS].filter(x => x !== c).map(x => `<li><a href="/${at(x ? x.slug : '', l)}">${esc(x ? x.name[l] : UI.h1)}</a>${x && !c ? ': ' + esc(x.intro[l]) : ''}</li>`).join('\n')}\n</ul></nav>\n`;
  const body = c ? `<h1>${esc(c.name[l])}</h1>\n<p>${esc(c.intro[l])}</p>\n${words(c, l)}${menu}` : `<h1>${UI.h1}</h1>\n<p>${esc(UI.lead[l])}</p>\n<p>${esc(UI.seekLine[l])}</p>\n${menu}<p>${LINKS.filter(x => x[1].startsWith('https:')).map(x => `<a href="${x[1]}">${x[0]}</a>`).join(' · ')} · <a href="${CV[1][l]}">${CV[0][l]}</a></p>\n`;
  const graph = c ? [{'@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: l, about: {'@id': HOME + '#me'}, isPartOf: {'@id': HOME + '#site'}}, ME, {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: UI.h1, item: HOME + at('', l)}, {'@type': 'ListItem', position: 2, name: c.name[l], item: url}]}]
    : [{'@type': 'WebSite', '@id': HOME + '#site', url: HOME, name: UI.h1, inLanguage: ['en', 'fr'], publisher: {'@id': HOME + '#me'}}, {'@type': 'ProfilePage', '@id': url, url, name: title, description: desc, inLanguage: l, mainEntity: {'@id': HOME + '#me'}, isPartOf: {'@id': HOME + '#site'}}, ME];
  let page = h; const put = (a, b) => { if (!page.includes(a)) throw new Error('not found in the page: ' + a); page = page.replaceAll(a, () => b); };
  put('<title>Alexandre Verrechia</title>', `<title>${esc(title)}</title>`); put('og:title" content="Alexandre Verrechia"', `og:title" content="${esc(title)}"`); put(DESC, esc(desc)); put(`"${HOME}"`, `"${url}"`); if (c) put('share.jpg', `share-${slug}.jpg`);
  put('<!--languages-->', [['en', 'en'], ['fr', 'fr'], ['x-default', 'en']].map(([k, x]) => `<link rel="alternate" hreflang="${k}" href="${HOME}${at(slug, x)}">`).join('\n'));
  if (l === 'fr') { put('<html lang="en"', '<html lang="fr"'); put('content="en_GB"', 'content="fr_BE"'); }
  put('<main id="path"></main>', `<main id="path"><div class="plain">\n${body}</div></main>`); put('</head>', `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': graph}).replace(/</g, '\\u003c')}</script>\n</head>`);
  await writeFile(join(out, (at(slug, l) || 'index') + '.html'), page);
}
const changed = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'site/content.js'], {encoding: 'utf8'}).trim(), dirty = execFileSync('git', ['status', '--porcelain', '--', 'site/content.js'], {encoding: 'utf8'}).trim(), day = dirty ? new Date().toISOString().slice(0, 10) : changed;
const PAGES = ['', ...SLUGS]; await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['en', 'fr'].flatMap(l => PAGES.map(s => `<url><loc>${HOME}${at(s, l)}</loc><lastmod>${day}</lastmod>${['en', 'fr'].map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${HOME}${at(s, x)}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
await writeFile(join(out, 'llms.txt'), `# ${UI.h1}\n\n> ${UI.lead.en} ${UI.seekLine.en}\n\n## Pages\n\n${CHAPTERS.map(c => `- [${c.name.en}](${HOME}${c.slug}): ${c.intro.en}`).join('\n')}\n\n## Français\n\n${CHAPTERS.map(c => `- [${c.name.fr}](${HOME}${c.slug}-fr)`).join('\n')}\n\n## Links\n\n${LINKS.filter(x => x[1].startsWith('https:')).map(x => `- [${x[0]}](${x[1]})`).join('\n')}\n`);
await mkdir(join(out, '.well-known'), {recursive: true}); await writeFile(join(out, '.well-known/security.txt'), `Contact: ${HOME}#contact\nExpires: ${Number(day.slice(0, 4)) + 1}${day.slice(4)}T00:00:00Z\nPreferred-Languages: en, fr\nCanonical: ${HOME}.well-known/security.txt\n`);

// what the browser may load: only this site, and the two small scripts of the page itself, named by their fingerprint
const sums = [...h.matchAll(/<script(?: type="importmap")?>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
const CSP = `default-src 'self'; script-src 'self' ${sums}; frame-src https://open.spotify.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data: https://113xa.net; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
const HEAD = {'Content-Security-Policy': CSP, 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'};

// old address -> place on the new page
const OLD = {axiom: '/axiom', ingenieur: '/studies', engineer: '/studies', projects: '/code', projets: '/code', contact: '/#contact'}, to = (path, l) => l === 'fr' ? (path.includes('#') ? path.replace('/#', '/fr#') : path + '-fr') : path.includes('#') ? path.replace('#', `?lang=${l}#`) : `${path}?lang=${l}`;
const redirects = [], rules = []; for (const l of ['fr', 'en']) { for (const k in OLD) { redirects.push({source: `/${l}/${k}`, destination: to(OLD[k], l), permanent: false}); rules.push(`RewriteRule ^${l}/${k}/?$ ${to(OLD[k], l)} [L,NE,R=302]`); } if (l === 'fr') { redirects.push({source: '/fr/:rest+', destination: '/fr', permanent: false}); rules.push('RewriteRule ^fr/.*$ /fr [L,R=302]'); } else { redirects.push({source: `/${l}/:rest*`, destination: `/?lang=${l}`, permanent: false}); rules.push(`RewriteRule ^${l}(/.*)?$ /?lang=${l} [L,R=302]`); } }
for (const [k, to] of [['parcours', 'studies'], ['frog-tech', 'code'], ['figures', '']]) { redirects.push({source: `/${k}`, destination: `/${to}`, permanent: false}); rules.push(`RewriteRule ^${k}(/.*)?$ /${to} [L,NE,R=302]`); }
const EACH = [...SLUGS, ...SLUGS.map(x => x + '-fr'), 'fr'].join('|');
rules.push('# the chapters have a page each: /axiom is axiom.html, /axiom-fr is its French page. Only the short address is shown.', 'RewriteCond %{THE_REQUEST} \\s/index\\.html[\\s?]', 'RewriteRule ^index\\.html$ / [L,R=301]', `RewriteCond %{THE_REQUEST} \\s/(${EACH})\\.html[\\s?]`, `RewriteRule ^(${EACH})\\.html$ /$1 [L,R=301]`, `RewriteRule ^(${EACH})/.*$ /$1 [L,R=302]`, `RewriteRule ^(${EACH})$ /$1.html [L]`);
rules.push('# scripts and styles with a fingerprint never change', 'RewriteCond %{QUERY_STRING} ^v=', 'RewriteRule \\.(js|css)$ - [E=LONG:1]');
rules.push('# only the contact script answers under api/ (apache/api/contact.php, to be uploaded to www/api/)', 'RewriteCond %{REQUEST_URI} !^/api/contact\\.php$', 'RewriteRule ^api(/|$) - [G,L]');
const LONG = 'public, max-age=31536000, immutable', entries = o => Object.entries(o).map(([key, value]) => ({key, value}));
await writeFile('vercel.json', JSON.stringify({$schema: 'https://openapi.vercel.sh/vercel.json', framework: null, installCommand: '', buildCommand: '', outputDirectory: 'public', cleanUrls: true, trailingSlash: false, redirects, headers: [{source: '/(.*)', headers: entries(HEAD)}, {source: '/(assets|fonts|lib)/(.*)', headers: entries({'Cache-Control': LONG})}, {source: '/(.*)\\.(js|css)', has: [{type: 'query', key: 'v'}], headers: entries({'Cache-Control': LONG})}]}, null, 2) + '\n');
await writeFile('apache/.htaccess', `Options -Indexes -MultiViews
DirectoryIndex index.html
ErrorDocument 404 /404.html
AddType application/javascript .js
AddType font/woff2 .woff2
AddType image/webp .webp
AddType audio/mpeg .mp3

RewriteEngine On
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^ https://113xa.net%{REQUEST_URI} [L,R=301]
# hidden files are never sent, except the folder for security.txt
RewriteRule (^|/)\\.(?!well-known/) - [F]
# addresses of the site before December 2026
${rules.join('\n')}

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/plain application/javascript image/svg+xml
</IfModule>
<IfModule mod_headers.c>
${Object.entries(HEAD).map(([k, v]) => `  Header always set ${k} "${v}"`).join('\n')}
  <FilesMatch "\\.(html|js|css)$">
    Header set Cache-Control "no-cache"
    Header set Cache-Control "${LONG}" env=LONG
  </FilesMatch>
  <FilesMatch "\\.(woff2|webp|jpg|png|ico|svg|mp3|bin)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
</IfModule>
`);
console.log('public site written to', out);
