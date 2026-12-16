// Tap the middle of several tiles (and the top of a tall building) and check which building's panel opens.
import { chromium } from 'playwright-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2], MW = 20;
const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); s.end(b) }) });
await new Promise(r => srv.listen(8767, r));
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
let fails = 0;
for (const [name, viewport, dpr, mobile] of [['phone', { width: 390, height: 844 }, 3, true], ['pc', { width: 1366, height: 768 }, 1, false], ['pc-short', { width: 1280, height: 600 }, 1, false], ['pc-hd', { width: 1920, height: 1080 }, 1, false]]) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: false, hasTouch: false, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8767/index.html'); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false;
    const g = s.pl[0].grid; g[1 * MW + 1] = { t: 'reactor', l: 1, dis: 0 }; g[3 * MW + 4] = { t: 'farm', l: 1, dis: 0 }; g[4 * MW + 1] = { t: 'lab', l: 1, dis: 0 };
    window.__SC.S = s; window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none' });
  // [tile index, dy in tiles from the tile's top edge, expected building]
  const cases = [[1 * MW + 1, .5, 'Fusion Reactor'], [2 * MW + 2, .5, 'Habitat Pod'], [2 * MW + 3, .5, 'Solar Array'], [3 * MW + 4, .5, 'Hydro Farm'], [4 * MW + 1, .5, 'Research Lab'], [1 * MW + 1, -.3, 'Fusion Reactor']];
  for (const [i, dy, want] of cases) {
    const pt = await p.evaluate(([i, dy]) => { const r = screenOf(i), k = view.s * wc.getBoundingClientRect().height / wc.height; return { x: r.x, y: r.y + dy * TS * k } }, [i, dy]);
    await p.mouse.click(pt.x, pt.y);
    await p.waitForTimeout(250);
    const got = await p.evaluate(() => { const m = document.getElementById('modal'); const t = m && m.style.display !== 'none' ? (m.querySelector('h2') || m).textContent.trim() : ''; if (m) m.style.display = 'none'; return t });
    const ok = got.includes(want); if (!ok) fails++;
    console.log(name.padEnd(9), ok ? 'ok  ' : 'FAIL', want.padEnd(15), 'tap', Math.round(pt.x) + ',' + Math.round(pt.y), '->', JSON.stringify(got.slice(0, 40)));
  }
  if (errs.length) { fails++; console.log(name, 'page errors:', errs) }
  await ctx.close();
}
await b.close(); srv.close(); process.exit(fails ? 1 : 0);
