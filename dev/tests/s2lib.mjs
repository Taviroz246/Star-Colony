// shared helpers for the Stage 2 tests: a static server for the game folder and a page opener
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
export async function serve(root) {
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(b) }) });
  await new Promise(r => srv.listen(0, r)); return { srv, url: `http://localhost:${srv.address().port}/index.html` };
}
export const DEV = { phone: [{ width: 390, height: 844 }, 3, true], pc: [{ width: 1366, height: 768 }, 1, false], hd: [{ width: 1920, height: 1080 }, 1, false], short: [{ width: 1280, height: 600 }, 1, false] };
// which browser: CHROME_PATH if set, else Google Chrome on Boss's Windows PC, else the Chromium that Playwright installed (Linux)
const WIN_CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export async function browser() { const exe = process.env.CHROME_PATH || (fs.existsSync(WIN_CHROME) ? WIN_CHROME : ''); return chromium.launch(exe ? { executablePath: exe } : {}) }
export async function open(b, url, dev, opts = {}) {
  const [viewport, dpr, mobile] = DEV[dev];
  const ctx = opts.ctx || await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()) });
  if (opts.before) await p.addInitScript(opts.before);
  await p.goto(url); await p.waitForTimeout(400); await p.waitForFunction(() => !document.getElementById('splash'));   // the DN Labs splash covers the first few seconds
  return { ctx, p };
}
// start a game from a state made in the page by fn (a function source string that returns S)
// opt.chapters: keep the automatic chapter cards (js/chapters.js); other suites start with the current chapter seen
export async function startWith(p, fn, opt = {}) {
  await p.evaluate(fn); await p.evaluate(() => { window.__SC.tutGap = 0 }); if (!opt.chapters) await p.evaluate(() => { window.__SC.chQuiet = true; if (S.tut) S.tut.chapters = 1; if (window.__SC.ch) S.chap = Math.max(S.chap, window.__SC.ch.chNow()) }); await p.evaluate(() => { window.__intro.t = 10; document.getElementById('bStart').click() });
  await p.waitForTimeout(900); await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none' });
}
