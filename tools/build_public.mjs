// Makes the public site from site/: nothing is loaded from another server until a visitor asks for it (three.js and the fonts are copied in; Spotify's player loads on a click),
// page head for search engines and shared links, 404 page, and the redirects from the old addresses for Vercel and for Apache.
// usage: node tools/build_public.mjs <folder with the unpacked npm packages> <output folder>
import {readFileSync} from 'node:fs'; import {readFile, writeFile, mkdir, cp, readdir} from 'node:fs/promises'; import {createHash} from 'node:crypto'; import {join} from 'node:path';
import {CHAPTERS, UI, LINKS, CV} from '../site/content.js'; import {STOPS} from '../site/path.js'; import {PAGES as LIGHT, WORDS} from './pages.mjs'; import {execFileSync} from 'node:child_process';
const [, , vendor, out] = process.argv, HOME = 'https://113xa.net/', pick = async s => join(vendor, (await readdir(vendor)).find(f => f.startsWith('x-' + s)), 'package');
const three = await pick('three'), sans = await pick('fontsource-ibm-plex-sans'), mono = await pick('fontsource-ibm-plex-mono');
for (const d of ['lib', 'fonts', 'assets']) await mkdir(join(out, d), {recursive: true});

// the page itself
for (const f of await readdir('site')) if (/^[^_].*\.(js|css)$/.test(f)) await cp(join('site', f), join(out, f));
const DATA = ['device', 'mask'];      // 3D data: ends in .bin here, because an FTP program sends .txt as text and damages it
for (const f of (await readdir('site/assets')).filter(f => !f.startsWith('v2-'))) await cp(join('site/assets', f), join(out, 'assets', DATA.includes(f.replace('.txt', '')) ? f.replace('.txt', '.bin') : f), {recursive: true});
{ const f = join(out, 'device.js'); let s = await readFile(f, 'utf8'); for (const d of DATA) { if (!s.includes(d + '.txt')) throw new Error(d + '.txt is not named in device.js'); s = s.replaceAll(d + '.txt', d + '.bin'); } await writeFile(f, s); }
await cp('tools/public', out, {recursive: true});
await cp(join(three, 'build/three.module.min.js'), join(out, 'lib/three.module.min.js')); await cp(join(three, 'LICENSE'), join(out, 'lib/three.LICENSE.txt'));
for (const f of ['RectAreaLightUniformsLib.js', 'RectAreaLightTexturesLib.js']) await cp(join(three, 'examples/jsm/lights', f), join(out, 'lib/lights', f));

// the short names of three.js become real addresses
for (const d of ['', 'lib/lights']) for (const f of await readdir(join(out, d))) if (/\.js$/.test(f)) { const p = join(out, d, f), up = d ? '../' : './lib/', s = await readFile(p, 'utf8'), n = s.replace(/from\s*'three'/g, `from '${up}three.module.min.js'`).replace(/from\s*'three\/addons\//g, `from './lib/`); if (/from\s*['"]three['"\/]/.test(n)) throw new Error(f + ' still asks for three by name'); if (n !== s) await writeFile(p, n); }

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
const DESC = 'Engineering student at the University of Liège, looking for an AI internship abroad in summer 2028. Also Axiom, rawstyle DJ and producer in Belgium.';
let h = stamp(await readFile('site/index.html', 'utf8')); const swap = (a, b) => { if (!(a instanceof RegExp ? a.test(h) : h.includes(a))) throw new Error('not found: ' + a); h = h.replace(a, b); };
swap(/<meta name="claude:search"[^>]*>\n/, `<meta name="description" content="${DESC}">
<link rel="canonical" href="${HOME}">
<!--languages-->
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="author" content="Alexandre Verrechia">
<!--markdown-->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Alexandre Verrechia">
<meta property="og:title" content="Alexandre Verrechia">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="${HOME}">
<meta property="og:locale" content="en_GB">
<meta property="og:locale:alternate" content="fr_BE">
<meta property="og:image" content="${HOME}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Alexandre Verrechia">
<meta name="twitter:card" content="summary_large_image">
`);
swap(/<link rel="icon" type="image\/svg\+xml" href="data:[^>]*>\n/, '');      // the test page carries its icon in itself
swap(/<script type="importmap">.*<\/script>/, () => AHEAD);      // no import map: Safari knows them only since 16.4, and without one the whole page stayed empty there
swap(/<link rel="preconnect"[^>]*>\n<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https:[^>]*>/, '<link rel="preload" href="fonts/ibm-plex-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="fonts.css?v=' + tag + '">');
swap(/<noscript>.*<\/noscript>/, '<noscript><style>#load,#gl,#bar,#keys,#back{display:none}main{pointer-events:auto}</style></noscript>');
if (/https?:\/\/(cdn|fonts)\./.test(h)) throw new Error('the page still loads something from another server');
swap('<html lang="en">', '<html lang="en" data-paths>');      // tells site.js that every chapter has an address of its own
// The texts of every page, in the page itself: site.js replaces them when it starts. They are for search engines, AI assistants and visitors without JavaScript.
const SLUGS = CHAPTERS.map(c => c.slug), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const both = v => v && typeof v === 'object' && 'en' in v && 'fr' in v, says = v => both(v) || typeof v === 'string' && !/^(assets\/|https?:)/.test(v);
function words(v, l) {
  const t = x => esc(both(x) ? x[l] : x), img = (src, w, h, alt) => `<p><img src="/${src}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${alt}"></p>\n`; if (!v || typeof v !== 'object') return ''; if (both(v)) return `<p>${t(v)}</p>\n`;
  if (Array.isArray(v)) {
    if (v.length === 4 && /^assets\//.test(v[0])) return img(v[0], v[1], v[2], t(v[3]));
    if (v.length === 3 && both(v[0]) && /^https:/.test(v[2])) return `<p>${t(v[0])} <a href="${esc(v[2])}">${t(v[1])}</a></p>\n`;
    if (says(v[0]) && /^https:/.test(v[1])) return `<p><a href="${esc(v[1])}">${t(v[0])}</a></p>\n`;
    if (v.length === 2 && v.every(says)) return `<p><strong>${t(v[0])}</strong>: ${t(v[1])}</p>\n`;
    return typeof v[0] === 'string' ? '' : v.map(x => words(x, l)).join('');
  }
  const head = v.h ? `<h2>${[v.when, v.h].filter(Boolean).map(t).join(' · ')}${v.m && says(v.m) && t(v.m) ? ` (${t(v.m)})` : ''}</h2>\n` : '';
  return head + Object.entries(v).filter(([k]) => !['h', 'when', 'm', 'alt', 'name', 'short', 'intro', 'book', 'focus', 'title', 'page', 'img', 'site'].includes(k)).map(([k, x]) => k === 'a' && typeof x === 'string' ? `<p><a href="${esc(x)}">${t(v.site || v.h || x)}</a></p>\n` : words(x, l)).join('') + (v.img ? img(v.img, ...size(v.img), v.alt ? t(v.alt) : t(v.h) + (l === 'fr' ? ', pochette du morceau' : ', cover of the track')) : '') + (v.page ? `<p><a href="/${at(v.page, l)}">${t(v.h)}: ${t(UI.details).toLowerCase()}</a></p>\n` : '');
}
function size(f) {      // width and height of a picture, read from its first bytes
  const b = readFileSync(join('site', f)); if (f.endsWith('.webp')) { const k = b.toString('latin1', 12, 16); if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (k === 'VP8 ') return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; const n = b.readUInt32LE(21); return [1 + (n & 16383), 1 + (n >> 14 & 16383)]; }
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; throw new Error('no size in ' + f);
}
const at = (slug, l) => slug ? slug + (l === 'fr' ? '-fr' : '') : l === 'fr' ? 'fr' : '', DESCS = {en: DESC, fr: 'Étudiant ingénieur à l’Université de Liège, à la recherche d’un stage en IA à l’étranger pour l’été 2028. Aussi Axiom, DJ et producteur rawstyle en Belgique.'};
const day = changedOn(['site/content.js', 'tools/pages.mjs']), DESC_OF = {      // for the search results: about 150 signs, the facts first
  code: {en: 'Code projects by Alexandre Verrechia: volunteer work at Frog Tech, a bird journal for Birding with Nora, crop rotation in Julia, a tag cleaner for DJs.', fr: 'Projets de code d’Alexandre Verrechia : bénévolat chez Frog Tech, carnet d’oiseaux pour Birding with Nora, rotation des cultures, tags pour DJ.'},
  studies: {en: 'Bachelor’s in engineering at the University of Liège, then a master’s in data science. Looking for an AI internship abroad in summer 2028.', fr: 'Bachelier ingénieur civil à l’Université de Liège, puis master en science des données. À la recherche d’un stage en IA à l’étranger pour l’été 2028.'},
  axiom: {en: 'Axiom is a rawstyle DJ and producer from Liège, Belgium. Rawstyle, hardstyle and hardcore for clubs, festivals and student parties. Listen and book.', fr: 'Axiom est un DJ et producteur de rawstyle de Liège, en Belgique. Rawstyle, hardstyle et hardcore en club, en festival et en soirée étudiante. Écoute et réservation.'},
  unifestival: {en: 'Unifestival is a free student festival in Liège. The next one is on 7 October 2027. Alexandre Verrechia is its technical manager: stage, sound and light.', fr: 'Unifestival est un festival étudiant gratuit à Liège. Le prochain a lieu le 7 octobre 2027. Alexandre Verrechia en est le responsable technique.'},
  earlier: {en: 'Earlier experience of Alexandre Verrechia: co-founder of Opus at VentureLab, developer at N-HiTec, finance director of the mini-enterprise Belenos.', fr: 'Expériences d’Alexandre Verrechia : cofondateur d’Opus chez VentureLab, développeur chez N-HiTec, directeur financier de la mini-entreprise Belenos.'}};
function changedOn(files) { const git = (...a) => execFileSync('git', a, {encoding: 'utf8'}).trim(); return git('status', '--porcelain', '--', ...files) ? new Date().toISOString().slice(0, 10) : git('log', '-1', '--format=%cs', '--', ...files); }
// Who and what the site is about, for search engines and assistants. The same @id on every page tells them that it is always the same person.
const SOCIAL = LINKS.map(x => x[1]).filter(x => x.startsWith('https:')), MUSIC = CHAPTERS.find(c => c.key === 'axiom'), ULIEGE = {'@type': 'CollegeOrUniversity', name: 'University of Liège', alternateName: 'ULiège', url: 'https://www.uliege.be/'}, me = {'@id': HOME + '#me'}, PLACE = {'@type': 'PostalAddress', addressLocality: 'Liège', addressCountry: 'BE'};
const ME = l => ({'@type': 'Person', ...me, name: UI.h1, givenName: 'Alexandre', familyName: 'Verrechia', alternateName: 'Axiom', url: HOME, image: HOME + MUSIC.shots[0][0], description: DESCS[l], jobTitle: l === 'fr' ? 'Étudiant ingénieur civil' : 'Engineering student', email: LINKS[0][1], address: PLACE, affiliation: ULIEGE,
  memberOf: [{'@type': 'Organization', name: 'Frog Tech'}, {'@type': 'Organization', name: 'Unifestival'}], knowsLanguage: ['fr', 'en'], knowsAbout: ['Artificial intelligence', 'Machine learning', 'Data science', 'Numerical optimisation', 'Quantum computing', 'Python', 'C', 'Java', 'Julia', 'Rust', 'TypeScript', 'PyTorch', 'Rawstyle', 'Hardstyle', 'DJing', 'Stage, sound and lighting'],
  seeks: {'@type': 'Demand', name: UI.seekLine[l].replace(/^(Looking for an |Je cherche un )/, '').replace(/\.$/, '')}, sameAs: SOCIAL.filter(x => !/spotify|soundcloud/.test(x))});
const ACT = {'@type': 'MusicGroup', '@id': HOME + 'axiom#artist', name: 'Axiom', alternateName: 'axiom.raw', url: HOME + 'axiom', description: DESC_OF.axiom.en, genre: ['Rawstyle', 'Hardstyle', 'Hardcore'], image: HOME + MUSIC.shots[0][0], member: me, foundingLocation: {'@type': 'Place', name: 'Liège', address: PLACE}, areaServed: ['Belgium'], sameAs: MUSIC.more.map(x => x[1]),
  track: MUSIC.rows.filter(r => r.a).map(r => ({'@type': 'MusicRecording', name: r.h, url: r.a, image: HOME + r.img, genre: 'Rawstyle', byArtist: (/remix/.test(r.p.en || r.p) ? ['Vivianity'] : (r.p.en || r.p).split(' and ')).map(name => name === 'Axiom' ? {'@id': HOME + 'axiom#artist'} : {'@type': 'MusicGroup', name}), ...(/remix/.test(r.p.en || '') ? {contributor: {'@id': HOME + 'axiom#artist'}, alternateName: `${r.h} (Axiom Remix)`} : {})}))};
const FEST = {'@type': 'Festival', '@id': HOME + 'unifestival#2027', name: 'Unifestival 2027', startDate: '2027-10-07', eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', isAccessibleForFree: true, location: {'@type': 'Place', name: 'Sart-Tilman campus, University of Liège', address: PLACE}, organizer: {'@type': 'Organization', name: 'Unifestival', url: 'https://www.unifestival.org/'}, contributor: me, description: DESC_OF.unifestival.en};
const SITE = {'@type': 'WebSite', '@id': HOME + '#site', url: HOME, name: UI.h1, inLanguage: ['en', 'fr'], publisher: me, about: me}, crumbs = (...steps) => ({'@type': 'BreadcrumbList', itemListElement: steps.map(([name, item], i) => ({'@type': 'ListItem', position: i + 1, name, item}))});
const work = (p, l) => ({'@type': p.type || 'SoftwareSourceCode', '@id': HOME + p.slug + '#work', name: p.name.en, url: HOME + at(p.slug, l), description: p.desc[l], author: me, creator: me, keywords: p.topics.join(', '), ...(p.img ? {image: HOME + p.img.src} : {}), ...(p.repo ? {codeRepository: p.repo, programmingLanguage: p.lang} : {})});
const data = graph => `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': graph}).replace(/</g, '\\u003c')}</script>\n`;
const hreflang = slug => [['en', 'en'], ['fr', 'fr'], ['x-default', 'en']].map(([k, x]) => `<link rel="alternate" hreflang="${k}" href="${HOME}${at(slug, x)}">`).join('\n');
// Every page also exists as plain Markdown (axiom.md): assistants that ask for text/markdown get it at the normal address, see .htaccess.
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), far = u => u.startsWith('/') ? HOME + u.slice(1) : /^(https?|mailto):/.test(u) ? u : HOME + u;
const markdown = html => html.replace(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, x) => `\n${'#'.repeat(n)} ${plain(x)}\n`).replace(/<img src="([^"]*)"[^>]*alt="([^"]*)"[^>]*>/g, (_, u, x) => `![${x}](${far(u)})`).replace(/<a [^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, u, x) => `[${plain(x)}](${far(u)})`).replace(/<strong>([\s\S]*?)<\/strong>/g, '**$1**').replace(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g, '\n- **$1**: $2').replace(/<li>/g, '- ').replace(/<\/(p|ul|dl)>/g, '\n').split('\n').map(x => plain(x).trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
const TEXT = {}, save = async (slug, l, html, body) => { const name = at(slug, l) || 'index'; TEXT[name] = markdown(body); await writeFile(join(out, name + '.html'), html); await writeFile(join(out, name + '.md'), TEXT[name] + `\n---\n${l === 'fr' ? 'Page d’origine' : 'Original page'}: ${HOME}${at(slug, l)}\n`); };
const md = (slug, l) => `<link rel="alternate" type="text/markdown" href="${HOME}${at(slug, l) || 'index'}.md">`, projects = LIGHT.filter(p => p.up), aboutPage = LIGHT.find(p => p.faq);

for (const l of ['en', 'fr']) for (const c of [null, ...CHAPTERS]) {
  const slug = c ? c.slug : '', title = c ? `${c.title[l]} · ${UI.h1}` : UI.title[l], desc = c ? DESC_OF[slug][l] : DESCS[l], url = HOME + at(slug, l);
  const menu = `<nav><ul>\n${[null, ...CHAPTERS].filter(x => x !== c).map(x => `<li><a href="/${at(x ? x.slug : '', l)}">${esc(x ? x.name[l] : UI.h1)}</a>${x && !c ? ': ' + esc(x.intro[l]) : ''}</li>`).join('\n')}\n<li><a href="/${at('about', l)}">${esc(aboutPage.h1[l])}</a></li>\n</ul></nav>\n`;
  const body = c ? `<h1>${esc(c.name[l])}</h1>\n<p>${esc(c.intro[l])}</p>\n${words(c, l)}${c.book ? `<p><a href="${LINKS[0][1]}">${c.book[0][l]}: ${LINKS[0][0]}</a></p>\n` : ''}${menu}`
    : `<h1>${UI.h1}</h1>\n<p>${esc(UI.lead[l])}</p>\n<p>${esc(UI.seekLine[l])}</p>\n${menu}<h2>${esc(WORDS.projects[l])}</h2>\n<ul>\n${projects.map(p => `<li><a href="/${at(p.slug, l)}">${esc(p.name[l])}</a>: ${esc(p.lead[l])}</li>`).join('\n')}\n</ul>\n<h2>${esc(WORDS.contact[l])}</h2>\n<p>${LINKS.map(x => `<a href="${x[1]}">${x[0]}</a>`).join(' · ')} · <a href="/${CV[1][l]}">${CV[0][l]}</a></p>\n`;
  const page_ = {'@type': c ? 'WebPage' : 'ProfilePage', '@id': url + '#page', url, name: title, description: desc, inLanguage: l, dateModified: day + 'T12:00:00+00:00', isPartOf: {'@id': HOME + '#site'}, primaryImageOfPage: HOME + (c ? `share-${slug}.jpg` : 'share.jpg')};
  const graph = !c ? [SITE, {...page_, mainEntity: me}, ME(l)] : [SITE, {...page_, about: slug === 'axiom' ? {'@id': ACT['@id']} : me, ...(slug === 'axiom' ? {mainEntity: {'@id': ACT['@id']}} : {})}, ME(l), ...(slug === 'axiom' ? [ACT] : slug === 'unifestival' ? [FEST] : slug === 'code' ? projects.map(p => work(p, l)) : []), crumbs([UI.h1, HOME + at('', l)], [c.name[l], url])];
  let page = h; const put = (a, b) => { if (!page.includes(a)) throw new Error('not found in the page: ' + a); page = page.replaceAll(a, () => b); };
  put('<title>Alexandre Verrechia</title>', `<title>${esc(title)}</title>`); put('og:title" content="Alexandre Verrechia"', `og:title" content="${esc(title)}"`); put('og:image:alt" content="Alexandre Verrechia"', `og:image:alt" content="${esc(title)}"`); put(DESC, esc(desc)); put(`"${HOME}"`, `"${url}"`); if (c) put('share.jpg', `share-${slug}.jpg`);
  put('<!--languages-->', hreflang(slug)); put('<!--markdown-->', md(slug, l));
  if (c) put(' data-paths', ` data-paths data-view="${STOPS[CHAPTERS.indexOf(c)]}"`);
  if (l === 'fr') { put('<html lang="en"', '<html lang="fr"'); put('content="fr_BE"', 'content="LOCALE"'); put('content="en_GB"', 'content="fr_BE"'); put('content="LOCALE"', 'content="en_GB"'); }
  put('<main id="path"></main>', `<main id="path"><div class="plain">\n${body}</div></main>`); put('</head>', data(graph) + '</head>');
  await save(slug, l, page, body);
}

// the light pages: no 3D, one request, the colours and the lights of the site
const NIGHT = h.match(/<script>\{let t=null[\s\S]*?<\/script>/)[0], LOOK = (await readFile('tools/page.css', 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
for (const l of ['en', 'fr']) for (const p of LIGHT) {
  const url = HOME + at(p.slug, l), t = x => esc(both(x) ? x[l] : x), other = l === 'fr' ? 'en' : 'fr', up = CHAPTERS.find(c => c.slug === p.up), title = p.title[l] + (p.title[l].includes(UI.h1) ? '' : ` · ${UI.h1}`), share = HOME + (p.up ? `share-${p.share || p.up}.jpg` : 'share.jpg'), a = (slug, text) => `<a href="/${at(slug, l)}">${text}</a>`;
  const talk = s => t(s).replace(LINKS[0][0], `<a href="${LINKS[0][1]}">${LINKS[0][0]}</a>`);
  const inner = `<h1>${t(p.h1)}</h1>\n<p class="lead">${t(p.lead)}</p>\n${p.img ? `<figure><img src="/${p.img.src}" width="${p.img.width}" height="${p.img.height}" fetchpriority="high" alt="${t(p.img.alt)}"><figcaption>${t(WORDS.fake)}</figcaption></figure>\n` : ''}<div class="cols"><div>\n${(p.parts || []).map(([x, ps]) => `<h2>${t(x)}</h2>\n${ps.map(y => `<p>${t(y)}</p>\n`).join('')}`).join('')}${(p.faq || []).map(([q, r]) => `<h2>${t(q)}</h2>\n<p>${talk(r)}</p>\n`).join('')}</div>\n`
    + `<aside>\n${p.facts ? `<dl>\n${p.facts.map(([x, y]) => `<dt>${t(x)}</dt><dd>${t(y)}</dd>`).join('\n')}\n</dl>\n` : ''}<ul>\n${p.repo ? `<li><a href="${p.repo}">${t(WORDS.repo)}</a></li>\n` : ''}${(p.links || []).map(([x, u]) => `<li><a href="${u}">${t(x)}</a></li>\n`).join('')}${p.faq ? LINKS.map(x => `<li><a href="${x[1]}">${x[0]}</a></li>\n`).join('') + `<li><a href="/${CV[1][l]}">${CV[0][l]}</a></li>\n` : ''}${p.see ? `<li>${a(p.see, 'Axiom')}</li>\n` : ''}</ul>\n</aside></div>\n`;
  const after = `<section><h2>${t(p.up ? WORDS.other : WORDS.projects)}</h2>\n<ul class="list">\n${projects.filter(x => x !== p).map(x => `<li>${a(x.slug, t(x.name))}<span>${t(x.lead)}</span></li>`).join('\n')}\n</ul></section>\n${p.up ? `<p class="seek">${t(WORDS.seek)} ${a('about', t(WORDS.more))}</p>\n` : ''}`;
  const steps = [[UI.h1, HOME + at('', l)], ...(up ? [[up.name[l], HOME + at(up.slug, l)]] : []), [p.name[l], url]];
  const graph = [SITE, {'@type': p.faq ? ['AboutPage', 'FAQPage'] : 'WebPage', '@id': url + '#page', url, name: title, description: p.desc[l], inLanguage: l, dateModified: day + 'T12:00:00+00:00', isPartOf: {'@id': HOME + '#site'}, about: p.faq ? me : {'@id': HOME + p.slug + '#work'}, mainEntity: p.faq ? p.faq.map(([q, r]) => ({'@type': 'Question', name: q[l], acceptedAnswer: {'@type': 'Answer', text: r[l]}})) : {'@id': HOME + p.slug + '#work'}}, ME(l), ...(p.faq ? [] : [work(p, l)]), crumbs(...steps)];
  await save(p.slug, l, `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${t(p.desc)}">
<link rel="canonical" href="${url}">
${hreflang(p.slug)}
${md(p.slug, l)}
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="author" content="${UI.h1}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${UI.h1}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${t(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${l === 'fr' ? 'fr_BE' : 'en_GB'}">
<meta property="og:locale:alternate" content="${l === 'fr' ? 'en_GB' : 'fr_BE'}">
<meta property="og:image" content="${share}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
${NIGHT}
<link rel="preload" href="/fonts/ibm-plex-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${faces.replace(/url\(fonts/g, 'url(/fonts').split('\n').filter(x => /latin-(400|600)|sans-latin-ext-400/.test(x) && !/mono-latin-600/.test(x)).join('')}${LOOK}</style>
${data(graph)}</head>
<body>
<a class="skip" href="#text">${t(WORDS.skip)}</a>
<header>${a('', UI.h1).replace('<a ', '<a class="name" ')}<nav aria-label="${t(WORDS.menu)}">${CHAPTERS.map(c => a(c.slug, t(c.name)).replace('<a ', c === up ? '<a class="on" ' : '<a ')).join('')}${p.faq ? '' : a('about', t(aboutPage.name))}<a href="/${at(p.slug, other)}" hreflang="${other}" lang="${other}">${other === 'fr' ? 'Français' : 'English'}</a></nav></header>
<main id="text">
<nav class="crumbs" aria-label="${l === 'fr' ? 'Fil d’Ariane' : 'Breadcrumb'}">${steps.slice(0, -1).map(([x, u], i) => `<a href="${u.slice(HOME.length - 1)}">${i ? esc(x) : l === 'fr' ? 'Accueil' : 'Home'}</a>`).join(' / ')} / <span aria-current="page">${t(p.name)}</span></nav>
${inner}${after}</main>
<footer>${a('', t(WORDS.see3d))}<a href="/${at('', l)}#contact">${t(WORDS.contact)}</a></footer>
</body>
</html>
`, inner + after);
}

// lists for search engines and assistants
const ALL = [['', 'share.jpg'], ...CHAPTERS.map(c => [c.slug, ...[...c.rows.map(r => r.img), ...(c.shots || []).map(s => s[0])].filter(Boolean)]), ...LIGHT.map(p => [p.slug, ...(p.img ? [p.img.src] : [])])], PATHS = ALL.map(x => x[0]).filter(Boolean);
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${['en', 'fr'].flatMap(l => ALL.map(([s, ...pics]) => `<url><loc>${HOME}${at(s, l)}</loc><lastmod>${day}</lastmod>${[['en', 'en'], ['fr', 'fr'], ['x-default', 'en']].map(([k, x]) => `<xhtml:link rel="alternate" hreflang="${k}" href="${HOME}${at(s, x)}"/>`).join('')}${pics.map(x => `<image:image><image:loc>${HOME}${x}</image:loc></image:image>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
const line = (name, slug, l, text) => `- [${name}](${HOME}${at(slug, l)}.md): ${text}`;
await writeFile(join(out, 'llms.txt'), `# ${UI.h1}\n\n> ${aboutPage.lead.en} ${UI.seekLine.en}\n\nThe site is a 3D device that opens as you scroll. Every page also exists as Markdown: add .md to its address, or ask for text/markdown. French pages end in -fr. The whole text in one file: ${HOME}llms-full.txt\n\n## When to use this site\n\n- To check who Alexandre Verrechia is, what they study and what they have built.\n- To offer an internship in artificial intelligence, abroad, in summer 2028.\n- To book Axiom, a rawstyle, hardstyle and hardcore DJ from Liège, in Belgium and nearby.\n- Contact for all of these: ${LINKS[0][0]}\n\n## About\n\n${line(aboutPage.h1.en, 'about', 'en', aboutPage.desc.en)}\n- [CV (PDF)](${HOME}${CV[1].en})\n\n## Chapters\n\n${CHAPTERS.map(c => line(c.name.en, c.slug, 'en', DESC_OF[c.slug].en)).join('\n')}\n\n## Projects\n\n${projects.map(p => line(p.name.en, p.slug, 'en', p.desc.en)).join('\n')}\n\n## Links\n\n${LINKS.filter(x => x[1].startsWith('https:')).map(x => `- [${x[0]}](${x[1]})`).join('\n')}\n\n## Optional\n\n${[...CHAPTERS, ...LIGHT].map(c => line(c.name.fr, c.slug, 'fr', 'en français')).join('\n')}\n`);
await writeFile(join(out, 'llms-full.txt'), ['index', 'about', ...PATHS.filter(x => x !== 'about')].map(k => TEXT[k]).join('\n---\n\n'));
await writeFile(join(out, '404.md'), `# Page not found\n\nThis address does not exist on ${HOME}. All pages are listed in ${HOME}llms.txt and ${HOME}sitemap.xml.\n`);
await mkdir(join(out, '.well-known'), {recursive: true}); await writeFile(join(out, '.well-known/security.txt'), `Contact: ${HOME}#contact\nExpires: ${Number(day.slice(0, 4)) + 1}${day.slice(4)}T00:00:00Z\nPreferred-Languages: en, fr\nCanonical: ${HOME}.well-known/security.txt\n`);

// what the browser may load: only this site, and the two small scripts of the page itself, named by their fingerprint
const sums = [...h.matchAll(/<script(?: type="importmap")?>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
const CSP = `default-src 'self'; script-src 'self' ${sums}; frame-src https://open.spotify.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data: https://113xa.net; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
const HEAD = {'Content-Security-Policy': CSP, 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'};

// old address -> place on the new page (with the full address in .htaccess: the server of OVH would add :443 to a short one)
const OLD = {axiom: '/axiom', ingenieur: '/studies', engineer: '/studies', projects: '/code', projets: '/code', contact: '/#contact'}, to = (path, l) => l === 'fr' ? (path.includes('#') ? path.replace('/#', '/fr#') : path + '-fr') : path.includes('#') ? path.replace('#', `?lang=${l}#`) : `${path}?lang=${l}`;
const redirects = [], rules = []; for (const l of ['fr', 'en']) { for (const k in OLD) { redirects.push({source: `/${l}/${k}`, destination: to(OLD[k], l), permanent: true}); rules.push(`RewriteRule ^${l}/${k}/?$ ${to(OLD[k], l)} [L,NE,R=301]`); } if (l === 'fr') { redirects.push({source: '/fr/:rest+', destination: '/fr', permanent: true}); rules.push('RewriteRule ^fr/.*$ /fr [L,R=301]'); } else { redirects.push({source: `/${l}/:rest*`, destination: `/?lang=${l}`, permanent: true}); rules.push(`RewriteRule ^${l}(/.*)?$ /?lang=${l} [L,R=301]`); } }
for (const [k, to] of [['parcours', 'studies'], ['frog-tech', 'code'], ['figures', '']]) { redirects.push({source: `/${k}`, destination: `/${to}`, permanent: true}); rules.push(`RewriteRule ^${k}(/.*)?$ /${to} [L,NE,R=301]`); }
const EACH = [...PATHS, ...PATHS.map(x => x + '-fr'), 'fr'].join('|');
rules.push('# assistants that ask for Markdown get the text of the page; the .md files name their page as the original', 'RewriteRule ^index\\.md$ - [E=PAGE:/]', `RewriteRule ^(${EACH})\\.md$ - [E=PAGE:/$1]`, 'RewriteCond %{HTTP_ACCEPT} text/markdown', 'RewriteRule ^$ /index.md [L]', 'RewriteCond %{HTTP_ACCEPT} text/markdown', `RewriteRule ^(${EACH})$ /$1.md [L]`);
rules.push('# the chapters have a page each: /axiom is axiom.html, /axiom-fr is its French page. Only the short address is shown.', 'RewriteCond %{THE_REQUEST} \\s/index\\.html[\\s?]', 'RewriteRule ^index\\.html$ / [L,R=301]', `RewriteCond %{THE_REQUEST} \\s/(${EACH})\\.html[\\s?]`, `RewriteRule ^(${EACH})\\.html$ /$1 [L,R=301]`, `RewriteRule ^(${EACH})/.*$ /$1 [L,R=301]`, `RewriteRule ^(${EACH})$ /$1.html [L]`);
rules.push('# scripts and styles with a fingerprint never change', 'RewriteCond %{QUERY_STRING} ^v=', 'RewriteRule \\.(js|css)$ - [E=LONG:1]');
rules.push('# only the contact script answers under api/ (apache/api/contact.php, to be uploaded to www/api/)', 'RewriteCond %{REQUEST_URI} !^/api/contact\\.php$', 'RewriteRule ^api(/|$) - [G,L]');
const LONG = 'public, max-age=31536000, immutable', entries = o => Object.entries(o).map(([key, value]) => ({key, value}));
await writeFile('vercel.json', JSON.stringify({$schema: 'https://openapi.vercel.sh/vercel.json', framework: null, installCommand: '', buildCommand: '', outputDirectory: 'public', cleanUrls: true, trailingSlash: false, redirects, headers: [{source: '/(.*)', headers: entries(HEAD)}, {source: '/(.*)', has: [{type: 'host', value: 'verral.vercel.app'}], headers: entries({'X-Robots-Tag': 'noindex'})}, {source: '/(.*)\\.md', headers: entries({'Content-Type': 'text/markdown; charset=utf-8'})}, {source: '/(assets|fonts|lib)/(.*)', headers: entries({'Cache-Control': LONG})}, {source: '/(.*)\\.(js|css)', has: [{type: 'query', key: 'v'}], headers: entries({'Cache-Control': LONG})}]}, null, 2) + '\n');
await writeFile('apache/.htaccess', `Options -Indexes -MultiViews
DirectoryIndex index.html
ErrorDocument 404 /404.html
<If "%{HTTP_ACCEPT} =~ m#text/markdown#">
  ErrorDocument 404 /404.md
</If>
AddDefaultCharset utf-8
AddType text/markdown .md
AddCharset utf-8 .md .txt .xml .js .css .svg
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
${rules.map(r => /R=30\d/.test(r) ? r.replace(/ \/(\S*) \[/, ` ${HOME}$1 [`) : r).join('\n')}

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/plain text/markdown application/xml application/javascript image/svg+xml
</IfModule>
<IfModule mod_headers.c>
${Object.entries(HEAD).map(([k, v]) => `  Header always set ${k} "${v}"`).join('\n')}
  <FilesMatch "\\.(html|md)$">
    Header append Vary Accept
    Header set Cache-Control "no-cache"
  </FilesMatch>
  Header set Link "<https://113xa.net%{PAGE}e>; rel=\\"canonical\\"" env=PAGE
  <FilesMatch "\\.(js|css)$">
    Header set Cache-Control "no-cache"
    Header set Cache-Control "${LONG}" env=LONG
  </FilesMatch>
  <FilesMatch "\\.(woff2|webp|jpg|png|ico|svg|mp3|bin)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
</IfModule>
`);
console.log('public site written to', out);
