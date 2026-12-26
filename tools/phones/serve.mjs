// Serves public/ with probe.js put into every page, and writes what the phones report to phones-out/report.txt.
import http from 'node:http'; import {readFile, appendFile, mkdir} from 'node:fs/promises'; import {extname, join, normalize} from 'node:path';
const OUT = process.env.OUT || 'phones-out', PORT = +process.env.PORT || 8790, probe = await readFile(new URL('./probe.js', import.meta.url), 'utf8'); await mkdir(OUT, {recursive: true});
const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream', '.json': 'application/json'};
const T0 = Date.now(), net = (k, u) => appendFile(join(OUT, 'net.txt'), `${((Date.now() - T0) / 1000).toFixed(1)}\t${k}\t${u}\n`);
http.createServer(async (q, r) => {
  if (q.method !== 'POST') { net('asked', q.url); r.on('finish', () => net('sent', q.url)); r.on('close', () => { if (!r.writableFinished) net('BROKEN', q.url); }); }
  if (q.method === 'POST') { let b = ''; for await (const x of q) b += x; try { for (const [t, k, v] of JSON.parse(b)) await appendFile(join(OUT, 'report.txt'), `${t}\t${k}\t${typeof v === 'string' ? v.replace(/\n/g, ' | ') : JSON.stringify(v)}\n`); } catch {} r.end(); return; }
  let p = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^([.][.][/\\])+/, ''); if (/[/\\]$/.test(p)) p += 'index.html';
  let f = join('public', p), b = await readFile(f).catch(() => null); if (!b) b = await readFile(f += '.html').catch(() => null); if (!b) { r.writeHead(404); r.end(); await appendFile(join(OUT, 'report.txt'), `-\t404\t${p}\n`); return; }
  if (f.endsWith('.html') && process.env.PROBE !== '0') b = b.toString().replace('<head>', () => '<head><script>' + probe + '</script>');
  r.writeHead(200, {'Content-Type': TYPE[extname(f)] || 'text/plain', 'Cache-Control': 'no-store'}); r.end(b);
}).listen(PORT, () => console.log('serving on ' + PORT));
