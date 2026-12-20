// 1) The default zoom for each map size and screen. 2) iPhone toolbar case: the map canvas is taller than the window
// (100vh > innerHeight); taps must still open the right building. Usage: node zoomtest.mjs <gameDir>
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2], MW = 40;
const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); s.end(b) }) });
await new Promise(r => srv.listen(8770, r));
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); let bad = 0;
const start = async (p, size) => { await p.evaluate((size) => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.pl[0].size = size;
  window.__SC.S = s; window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() }, size); await p.waitForTimeout(900);
  await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none' }) };
console.log('== default zoom (z = zoom used, fit = whole map fits, seen@2x = share of the map in view at 2x)');
for (const [name, viewport, dpr] of [['phone', { width: 390, height: 844 }, 3], ['pc-1366x768', { width: 1366, height: 768 }, 1], ['pc-1920x1080', { width: 1920, height: 1080 }, 1], ['pc-1280x600', { width: 1280, height: 600 }, 1]]) {
  const row = [];
  for (const size of [6, 8, 10, 12, 14, 16, 20]) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, serviceWorkers: 'block' }); const p = await ctx.newPage();
    await p.goto('http://localhost:8770/index.html'); await p.waitForTimeout(300); await p.waitForFunction(() => !document.getElementById('splash'));   // the DN Labs splash would swallow the first tap await start(p, size);
    const r = await p.evaluate(() => ({ z: view.z, f: fitScale(), seen: Math.min(1, G.w / (2 * mapW())) * Math.min(1, G.h / (2 * mapH())) }));
    row.push(`${size}:z${+r.z.toFixed(2)}(fit ${+r.f.toFixed(2)}, seen@2x ${Math.round(r.seen * 100)}%)`); await ctx.close() }
  console.log(name.padEnd(13), row.join('  '));
}
console.log('== iPhone toolbar: canvas 120 px taller than the window');
for (const size of [6, 10]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, serviceWorkers: 'block' }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8770/index.html'); await p.waitForTimeout(300); await p.waitForFunction(() => !document.getElementById('splash'));   // the DN Labs splash would swallow the first tap
  await p.evaluate((size) => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.pl[0].size = size;
    const g = s.pl[0].grid; g[1 * MW + 1] = { t: 'reactor', l: 1, dis: 0 }; g[(size - 1) * MW + (size - 2)] = { t: 'lab', l: 1, dis: 0 }; g[(size - 2) * MW + 1] = { t: 'farm', l: 1, dis: 0 };
    window.__SC.S = s; window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() }, size);
  await p.waitForTimeout(900);
  await p.addStyleTag({ content: '#world{height:calc(100% + 120px)!important;bottom:auto!important}' });
  await p.evaluate(() => { resizeWorld(); const m = document.getElementById('modal'); if (m) m.style.display = 'none' }); await p.waitForTimeout(400);
  const geo = await p.evaluate(() => ({ cv: Math.round(wc.getBoundingClientRect().height), win: innerHeight }));
  const cases = [[1 * MW + 1, .5, 'Fusion Reactor'], [1 * MW + 1, -.3, 'Fusion Reactor'], [2 * MW + 2, .5, 'Habitat Pod'], [2 * MW + 3, .5, 'Solar Array'],
    [(size - 2) * MW + 1, .5, 'Hydro Farm'], [(size - 1) * MW + (size - 2), .5, 'Research Lab']];
  for (const [i, dy, want] of cases) {
    const pt = await p.evaluate(([i, dy]) => { const r = screenOf(i), k = view.s * wc.getBoundingClientRect().height / wc.height; return { x: r.x, y: r.y + dy * TS * k } }, [i, dy]);
    if (pt.y > geo.win - 5) { console.log('  map', size, 'skip', want, '(below the window at y', Math.round(pt.y) + ')'); continue }
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(250);
    const got = await p.evaluate(() => { const m = document.getElementById('modal'); const t = m && m.style.display !== 'none' ? (m.querySelector('h2') || m).textContent : ''; if (m) m.style.display = 'none'; return t });
    const ok = got.includes(want); if (!ok) bad++;
    console.log('  map', size, ok ? 'ok  ' : 'FAIL', want.padEnd(15), 'tap', Math.round(pt.x) + ',' + Math.round(pt.y), `(canvas ${geo.cv} px tall, window ${geo.win})`);
  }
  if (errs.length) { bad++; console.log('  page errors:', errs) }
  await ctx.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
