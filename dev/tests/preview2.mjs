// Star Colony 3.5 preview: a dense late-game colony on each of the 6 planets, phone (390x844 @3x) and PC (1366x768),
// fit view and zoomed in, plus one night shot. Fails on any page error. Usage: node preview2.mjs <gameDir> <outDir>
import { chromium } from 'playwright-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [root, out] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(b) }) });
await new Promise(r => srv.listen(8768, r));
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const PL = ['luna', 'mars', 'europa', 'io', 'titan', 'gaia'];
let bad = 0;
for (const [dev, viewport, dpr, mobile] of [['phone', { width: 390, height: 844 }, 3, true], ['pc', { width: 1366, height: 768 }, 1, false]]) {
  for (let pi = 0; pi < 6; pi++) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
    await p.goto('http://localhost:8768/index.html'); await p.waitForTimeout(400);
    await p.evaluate((pi) => {
      const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.pop = 2400; s.stage = 6; s.music = false; s.sfx = false; s.cur = pi;
      const own = { 1: 'rmx', 2: 'ice', 3: 'magx', 4: 'he3', 5: 'biox' }[pi];
      const L = ['hab', 'solar', 'oxy', 'farm', 'mine', 'market', 'lab', 'park', 'drill', 'reactor', 'factory', 'med', 'cargo', 'arc', 'port', 'uni', 'harv',
        'terra', 'spire', 'gex', 'qins', 'quant', 'ring', 'anti', 'dyson', 'gate'].concat(own ? [own, own] : []);
      s.pl.forEach((q, i) => { q.col = true; q.size = 10; q.stock = 5 });
      const g = s.pl[pi].grid; g.fill(null); let n = 0;
      for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const h = (x * 37 + y * 91 + pi * 13) % 11; if (h < 2) continue; g[y * MW + x] = { t: L[n++ % L.length], l: 1 + (h % 3), dis: 0 } }
      window.__SC.S = s; window.__intro.t = 10; document.getElementById('bStart').click();
    }, pi);
    await p.waitForTimeout(3500);
    await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none'; document.querySelectorAll('.toast').forEach(e => e.remove()) });
    await p.screenshot({ path: path.join(out, `${PL[pi]}-${dev}.png`) });
    if (pi === 0 || pi === 5) { await p.evaluate(() => { window.__SC.zoomBy(1); window.__SC.zoomBy(1) }); await p.waitForTimeout(600); await p.screenshot({ path: path.join(out, `${PL[pi]}-${dev}-zoom.png`) }) }
    if (pi === 0) { await p.evaluate(() => { window.__SC.S.t = 600 }); await p.waitForTimeout(800); await p.screenshot({ path: path.join(out, `${PL[pi]}-${dev}-night.png`) }) }
    console.log(dev.padEnd(6), PL[pi].padEnd(7), 'errors:', errs.length ? errs : 'none'); bad += errs.length;
    await ctx.close();
  }
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
