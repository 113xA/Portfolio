// Makes the pictures that stand in for the 3D while it loads, and where it never runs: site/assets/still/<view>-<tall|wide>-<day|night>.webp
// node tools/stills.mjs [view,view] with the site served on http://127.0.0.1:8772 and PLAYWRIGHT=<folder that holds node_modules/playwright>
import {createRequire} from 'node:module'; import {mkdir, writeFile} from 'node:fs/promises'; import {STOPS} from '../site/path.js';
const {chromium} = createRequire((process.env.PLAYWRIGHT || process.cwd()) + '/x.js')('playwright'), OUT = 'site/assets/still', VIEWS = ['home', 'open', ...STOPS, 'end'], only = process.argv[2]?.split(',');
const SHAPES = {tall: {viewport: {width: 432, height: 936}, deviceScaleFactor: 2}, wide: {viewport: {width: 1600, height: 900}, deviceScaleFactor: 1.2}};
await mkdir(OUT, {recursive: true}); const browser = await chromium.launch({channel: 'chrome', args: ['--force_high_performance_gpu']});
await Promise.all(Object.entries(SHAPES).map(async ([shape, size]) => {
  const page = await browser.newPage({...size, reducedMotion: 'reduce'}); await page.goto('http://127.0.0.1:8772/#/'); await page.waitForFunction(() => window.__device?.warm, null, {timeout: 60000});
  await page.addStyleTag({content: 'body>*:not(#gl){visibility:hidden!important}'});
  for (const [i, view] of VIEWS.entries()) { if (only && !only.includes(view)) continue; for (const light of [1, 0]) {
    await page.evaluate(([u, light]) => { __device.jump(u, light); }, [i, light]); await page.waitForTimeout(1800);
    const url = await page.evaluate(() => { const c = document.getElementById('gl'), k = document.createElement('canvas'); __device.draw(); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k.toDataURL('image/webp', .82); });
    const bytes = Buffer.from(url.split(',')[1], 'base64'); await writeFile(`${OUT}/${view}-${shape}-${light ? 'day' : 'night'}.webp`, bytes); console.log(view, shape, light, bytes.length >> 10, 'KB');
  } }
}));
await browser.close();
