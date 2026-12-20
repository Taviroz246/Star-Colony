// Pick Habitat Pod in the build menu, tap an empty tile, check it is placed and credits went down (phone touch and PC mouse)
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2];
const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); s.end(b) }) });
await new Promise(r => srv.listen(8769, r));
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); let bad = 0;
for (const [name, viewport, dpr, mobile] of [['phone', { width: 390, height: 844 }, 3, true], ['pc', { width: 1366, height: 768 }, 1, false]]) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8769/index.html'); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; window.__SC.S = s; window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() });
  await p.waitForTimeout(1500); await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none' });
  const cr0 = await p.evaluate(() => window.__SC.S.cr);
  const card = p.locator('#build >> text=Habitat Pod').first(); if (mobile) await card.tap(); else await card.click();
  const pt = await p.evaluate(() => { const i = 3 * MW + 4, r = screenOf(i), k = view.s * wc.getBoundingClientRect().height / wc.height; return { x: r.x, y: r.y + .5 * TS * k } });
  if (mobile) await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y);
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => ({ g: window.__SC.S.pl[0].grid[3 * MW + 4], cr: window.__SC.S.cr }));
  const ok = r.g && r.g.t === 'hab' && r.cr < cr0; if (!ok || errs.length) bad++;
  console.log(name, ok ? 'ok' : 'FAIL', 'placed:', r.g && r.g.t, 'credits', Math.round(cr0), '->', Math.round(r.cr), 'errors:', errs.length ? errs : 'none');
  await ctx.close() }
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
