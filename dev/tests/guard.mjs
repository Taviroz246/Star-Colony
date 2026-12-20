// Tap-through test: a building sits exactly under where its Upgrade button will appear. A map tap must open the
// window without upgrading; a deliberate tap on Upgrade (600 ms later) must upgrade. Usage: node guard.mjs <gameDir>
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2], port = 8772 + Math.floor(Math.random() * 100);
const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); s.end(b) }) });
await new Promise(r => srv.listen(port, r));
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); let bad = 0;
for (const [name, viewport, dpr, mobile] of [['phone-touch', { width: 390, height: 844 }, 3, true], ['pc-mouse', { width: 1366, height: 768 }, 1, false]]) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/index.html`); await p.waitForTimeout(400);
  await p.waitForFunction(() => !document.getElementById('splash'));   // the DN Labs splash would swallow the taps
  await p.evaluate(() => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 9999; s.mi = 999; s.pl[0].size = 10;
    window.__SC.S = s; window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() });
  await p.waitForTimeout(1200); await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none' });
  // where does the Upgrade button appear? open a lab's window once to measure it
  const at = await p.evaluate(() => { const g = window.__SC.S.pl[0].grid; g[0] = { t: 'lab', l: 1, dis: 0 }; window.__SC.tileClick(0);
    const r = document.getElementById('tUp').getBoundingClientRect(); document.getElementById('modal').style.display = 'none'; g[0] = null;
    const x = r.left + r.width / 2, y = r.top + r.height / 2, [qx, qy] = toCv(x, y), X = (qx - view.ox) / view.s, Y = (qy - view.oy) / view.s - TOP;
    const tx = Math.floor(X / TS), ty = Math.floor(Y / TS), i = ty * MW + tx; g[i] = { t: 'lab', l: 1, dis: 0 }; return { x, y, i, tx, ty } });
  await p.waitForTimeout(300);
  if (mobile) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y);
  await p.waitForTimeout(600);
  const a = await p.evaluate(i => ({ open: document.getElementById('modal').style.display === 'flex', l: window.__SC.S.pl[0].grid[i].l }), at.i);
  const okA = a.open && a.l === 1;
  const up = await p.evaluate(() => { const r = document.getElementById('tUp').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
  if (mobile) await p.touchscreen.tap(up.x, up.y); else await p.mouse.click(up.x, up.y);
  await p.waitForTimeout(400);
  const l2 = await p.evaluate(i => window.__SC.S.pl[0].grid[i].l, at.i), okB = l2 === 2;
  if (!okA || !okB || errs.length) bad++;
  console.log(name.padEnd(12), `map tap at tile ${at.tx},${at.ty}: window open ${a.open}, level ${a.l} ->`, okA ? 'ok (no upgrade)' : 'FAIL (tap went through)',
    `| deliberate Upgrade tap: level ${l2} ->`, okB ? 'ok' : 'FAIL', errs.length ? errs : '');
  await ctx.close() }
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
