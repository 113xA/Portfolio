// Looks for mistakes before a visitor finds them: broken scripts, a public/ that is older than site/, pages without a title, dead links and missing files.
// usage: npm run check (after npm run build)
import {readFile, readdir, access} from 'node:fs/promises'; import {execFileSync, spawnSync} from 'node:child_process'; import {join} from 'node:path';
const bad = [], say = (where, what) => bad.push(`${where}: ${what}`), there = f => access(f).then(() => true, () => false);

for (const d of ['site', 'tools']) for (const f of await readdir(d)) if (/\.m?js$/.test(f)) { const r = spawnSync(process.execPath, ['--check', join(d, f)], {encoding: 'utf8'}); if (r.status) say(`${d}/${f}`, r.stderr.split('\n').find(x => /Error/.test(x)) || 'not valid'); }

// In a clean checkout a fresh build may change nothing but the date of the last change.
if (process.env.CI) {
  const git = (...a) => execFileSync('git', a, {encoding: 'utf8', maxBuffer: 1e9}), date = s => s.replace(/\d{4}-\d\d-\d\d/g, 'DATE');
  for (const f of git('status', '--porcelain', '-uall', '--', 'public', 'vercel.json', 'apache').split('\n').filter(Boolean).map(x => x.slice(3))) { let old = ''; try { old = git('show', 'HEAD:' + f); } catch { } if (date(old) !== date(await readFile(f, 'utf8').catch(() => ''))) say(f, 'is not what the build makes of site/. Run npm run build and commit the result.'); }
}

const pages = (await readdir('public')).filter(f => f.endsWith('.html') && !/^(google|BingSite|404)/i.test(f)), titles = new Map(), vercel = JSON.parse(await readFile('vercel.json', 'utf8')), moved = vercel.redirects.map(r => r.source);
for (const f of pages) {
  const h = await readFile(join('public', f), 'utf8'), get = r => h.match(r)?.[1], title = get(/<title>([^<]*)<\/title>/), desc = get(/<meta name="description" content="([^"]*)"/), own = f === 'index.html' ? '' : f.slice(0, -5);
  if (!title) say(f, 'no title'); else if (titles.has(title)) say(f, 'same title as ' + titles.get(title)); titles.set(title, f);
  if (!desc || desc.length > 175) say(f, `description of ${desc?.length ?? 0} signs`);
  if ((h.match(/<h1[ >]/g) || []).length !== 1) say(f, 'needs exactly one h1');
  if (get(/<link rel="canonical" href="https:\/\/113xa\.net\/([^"]*)"/) !== own) say(f, 'wrong canonical address'); if (!(own === 'fr' || own.endsWith('-fr') ? /<html lang="fr"/ : /<html lang="en"/).test(h)) say(f, 'wrong language');
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(j); } catch { say(f, 'structured data is not valid'); }
  for (const [, u] of h.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) { if (/^(https?:|mailto:|data:)/.test(u)) continue; const p = u.replace(/^\//, ''); if (p && !moved.includes('/' + p) && !await there(join('public', p)) && !await there(join('public', p + '.html'))) say(f, 'dead link to ' + u); }
}
const map = await readFile('public/sitemap.xml', 'utf8'); for (const [, u] of map.matchAll(/<loc>https:\/\/113xa\.net\/([^<]*)<\/loc>/g)) if (!pages.includes((u || 'index') + '.html')) say('sitemap.xml', 'names a page that does not exist: ' + u);
// quality control: whatever a computer needs for a whole picture, what is chosen fits, effects go before sharpness, and a faster chip never gets less
{ const {cost, plan, roomFor} = await import('../site/pace.js'); let was = null; for (let full = 1; full < 120; full += .5) { const room = roomFor(16.7), [level, scale] = plan(full, room); if (scale > .45 && full * cost(level, scale) > room * 1.001) say('pace.js', 'too much for ' + full + ' ms'); if (scale < 1 && level < 3) say('pace.js', 'sharpness goes before the effects at ' + full + ' ms'); if (was && (level < was[0] || scale > was[1])) say('pace.js', 'a slower chip gets more at ' + full + ' ms'); was = [level, scale]; } if (roomFor(4.17) < 12 || roomFor(16.7) > 16.7) say('pace.js', 'the time for a picture is wrong'); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(`${pages.length} pages and all scripts are fine`);
