// Opens the built site in a browser and uses it: chapters, project pages, back, Escape, menu, both languages. Any script error fails.
// usage: npm run smoke (after npm run build). PLAYWRIGHT=<folder with node_modules/playwright> and CHANNEL=chrome use what is installed elsewhere.
import {createRequire} from 'node:module'; import {spawn} from 'node:child_process';
const {chromium} = createRequire((process.env.PLAYWRIGHT || process.cwd()) + '/x.js')('playwright'), PORT = 8791, HOME = `http://127.0.0.1:${PORT}`;
const server = spawn(process.execPath, ['tools/serve_public.mjs', PORT, 'public'], {stdio: 'ignore'}); const bad = [], same = (what, is, want) => { if (is !== want) bad.push(`${what}: "${is}" instead of "${want}"`); };
try {
  for (let i = 0; i < 50; i++) { if (await fetch(HOME).then(() => 1, () => 0)) break; await new Promise(r => setTimeout(r, 100)); }
  const browser = await chromium.launch({channel: process.env.CHANNEL});
  const visit = async (name, size, steps) => {
    const page = await browser.newPage({...size, locale: 'en-GB'}); page.on('pageerror', e => bad.push(`${name}: ${e.message}`)); page.on('response', r => { if (r.status() >= 400) bad.push(`${name}: ${r.status()} ${r.url()}`); });
    const title = async want => { await page.waitForFunction(w => document.querySelector('h1')?.textContent.trim() === w, want, {timeout: 15000}).catch(() => {}); same(`${name} ${new URL(page.url()).pathname}`, (await page.locator('h1').allTextContents()).join(' | ').trim(), want); };
    try { await steps(page, title); } catch (e) { bad.push(`${name}: ${e.message.split('\n')[0]}`); } await page.close();
  };
  await Promise.all([
    visit('computer', {viewport: {width: 1280, height: 800}}, async (page, title) => {
      await page.goto(HOME); await title('Alexandre Verrechia'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); same('skip link', await page.evaluate(() => document.activeElement.tagName), 'H1');
      await page.locator('#tools a, #bar a, nav a').filter({hasText: 'Axiom'}).first().click(); await title('Axiom'); same('Spotify before a press', await page.locator('iframe').count(), 0);
      await page.keyboard.press('Escape'); await title('Alexandre Verrechia');
    }),
    visit('phone', {viewport: {width: 390, height: 800}, hasTouch: true, isMobile: true}, async (page, title) => {
      await page.goto(HOME + '/bird-journal'); await title('Bird Journal: made for Birding with Nora'); await page.locator('#back').click(); await title('Code projects');
      await page.goBack(); await title('Bird Journal: made for Birding with Nora'); await page.goto(HOME + '/fr'); same('language', await page.evaluate(() => document.documentElement.lang), 'fr'); await title('Alexandre Verrechia');
    }),
  ]); await browser.close();
} finally { server.kill(); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('The site opens and answers on computer and phone');
