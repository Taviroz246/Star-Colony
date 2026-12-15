// Stage 2 polish checks: Trade Hub selling (buttons and by beam), the Lunar Quartz card (5-column bar on phone,
// one column on PC), flow numbers on beams. Usage: node polish.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of ['phone', 'pc']) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 5000; s.mi = 500; s.pop = 40; s.stage = 2;
    s.tut = { extractor: 1, beam: 1 }; s.pl[0].size = 8; window.__SC.S = s });
  await p.evaluate(() => { paused = true; const g = P().grid, o = mapOff(8), put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0 }, e));
    // deposits in an 8x8 Luna map: grid (5,5) and (3,6)
    put(5, 5, 'ext'); put(4, 4, 'store', { st: 60 }); put(6, 3, 'market'); put(1, 1, 'reactor', { l: 3 }); window.__SC.v35.reindex(); const id = (x, y) => g[y * MW + x].id;
    S.beams = [{ f: id(5, 5), t: id(4, 4) }, { f: id(4, 4), t: id(6, 3) }]; renderAll(); paused = true });
  const card = await p.evaluate(() => { const c = document.querySelector('#res .r[data-k="lq"]'); const cols = new Set([...document.querySelectorAll('#res .r')].map(e => Math.round(e.getBoundingClientRect().top))).size; return { has: !!c, text: c && c.textContent, cols, chip: !!document.querySelector('#uniq [data-k="lq"]') } });
  check(dev, 'Lunar Quartz is a resource card (no extra chip)', card.has && !card.chip, JSON.stringify(card));
  check(dev, dev === 'phone' ? 'Phone resource bar is 2 rows' : 'PC resource bar is one column (9 rows)', dev === 'phone' ? card.cols === 2 : card.cols === 9, 'rows ' + card.cols);
  // selling by button: 10 Lunar Quartz -> +30 credits, taken out of Storage
  const sold = await p.evaluate(() => { tick(.1); const lq0 = S.lq, cr0 = S.cr; window.__SC.v35.sellCrystal('lq', 10); return { dLq: +(lq0 - S.lq).toFixed(2), dCr: +(S.cr - cr0).toFixed(2), st: +P().grid[4 * MW + 4].st.toFixed(2), lq: S.lq } });
  check(dev, 'Selling 10 Lunar Quartz gives 30 credits, taken from Storage', sold.dLq === 10 && sold.dCr === 30 && Math.abs(sold.st - sold.lq) < .01, JSON.stringify(sold));
  // selling by beam: run the colony, the Storage -> Trade Hub beam sells everything that arrives
  const flow = await p.evaluate(() => { const cr0 = S.cr; let taxes = 0; for (let k = 0; k < 300; k++) { const c = S.cr; tick(.1); } const b2 = S.beams[1]; return { fl: +(b2._fl || 0).toFixed(2), sold: +(S._sold || 0).toFixed(2), st: +P().grid[4 * MW + 4].st.toFixed(2) } });
  check(dev, 'A beam into the Trade Hub sells crystals automatically', flow.sold > .5 && flow.fl > .1, JSON.stringify(flow));
  await p.evaluate(() => { paused = false; speed = 3; renderBottom(); window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 5 * TS; view.cy = TOP + 4.5 * TS; clampView() });
  await p.waitForTimeout(4000);
  await p.screenshot({ path: `${out}/polish-${dev}.png` });
  // the Trade Hub window offers selling
  await p.evaluate(() => { paused = true; S.beams = S.beams.slice(0, 1); P().grid[4 * MW + 4].st = 60; tick(.1); tileClick(3 * MW + 6) }); await p.waitForTimeout(500);
  const win = await p.evaluate(() => ({ sec: /Sell crystals/.test(document.getElementById('mbox').textContent), btns: document.querySelectorAll('[data-sell]').length }));
  check(dev, 'Trade Hub window has the Sell crystals section', win.sec && win.btns >= 3, JSON.stringify(win));
  await p.screenshot({ path: `${out}/polish-${dev}-tradehub.png` });
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
