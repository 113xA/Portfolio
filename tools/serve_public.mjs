// Serves the public build with the same headers and redirects as the live site. usage: node tools/serve_public.mjs <port> <folder>
import http from 'node:http'; import {readFile} from 'node:fs/promises'; import {join, extname, normalize} from 'node:path';
const [, , port, dir] = process.argv, conf = JSON.parse(await readFile('vercel.json', 'utf8'));
const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.bin': 'application/octet-stream', '.xml': 'application/xml'};
const rules = conf.redirects.map(r => [new RegExp('^' + r.source.replace(/\/:rest\*$/, '(/.*)?') + '/?$'), r.destination]);
http.createServer(async (q, a) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname); for (const h of conf.headers[0].headers) if (h.key !== 'Strict-Transport-Security') a.setHeader(h.key, h.value);
  const to = rules.find(([r]) => r.test(path)); if (to) { a.writeHead(307, {Location: to[1]}); return a.end(); }
  const f = join(dir, normalize(path === '/' ? '/index.html' : extname(path) ? path : path + '.html')); try { const b = await readFile(f); a.setHeader('Content-Type', TYPE[extname(f)] || 'application/octet-stream'); a.end(b); } catch { a.writeHead(404, {'Content-Type': TYPE['.html']}); a.end(await readFile(join(dir, '404.html'))); }
}).listen(+port, '127.0.0.1');
