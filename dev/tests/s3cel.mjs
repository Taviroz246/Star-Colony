// Group 6 test: stage-up and new-planet celebrations, Share (share sheet and download). Saves the share image.
// Usage: DEVS=phone,pc,hd,short node s3cel.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
import fs from 'node:fs';
const MW = 20, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev, {});
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 9000; s.mi = 900; s.stage = 1; s.pop = 100; s.rs = 30;
    s.tut = { extractor: 1, beam: 1 }; s.mis = 3; const g = s.pl[0].grid; for (const [x, y, t] of [[1, 1, 'solar'], [2, 1, 'solar'], [1, 3, 'hab'], [2, 3, 'hab'], [3, 3, 'farm'], [4, 3, 'oxy'], [3, 1, 'lab']]) g[y * MW + x] = { t, l: 2, dis: 0 }; window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(300) };
  const lq = await E(() => { paused = true; tick(.1); renderRes(); const c = document.querySelector('#res .r[data-k="lq"] i'); return { t: c.textContent, fits: c.scrollWidth <= c.clientWidth + 1 } });
  check(dev, 'Lunar Quartz card label fits (' + (dev === 'phone' ? 'No store' : 'No Storage') + ')', lq.fits && lq.t === (dev === 'phone' ? 'No store' : 'No Storage'), JSON.stringify(lq));
  // ---- a small goal keeps its toast ----
  await E(() => { paused = true; S.mis = GOALS.findIndex(m => m[0] === 'Have 3 Habitat Pods'); P().grid[5 * MW + 5] = { t: 'hab', l: 1, dis: 0 }; checkProgress() });
  check(dev, 'A small goal keeps the normal toast (no big celebration)', await E(() => !window.__SC.celeb.open && [...document.querySelectorAll('.toast')].some(t => /Goal complete/.test(t.textContent))));
  const mh = await E(() => { const m = pixelText('M', '#7dd3fc', '#ffffff'), h = pixelText('H', '#7dd3fc', '#ffffff'), lit = (c, X, Y) => c.getContext('2d').getImageData(X, Y, 1, 1).data[0] > 60;
    return { v: lit(m, 3, 3) && lit(m, 7, 3) && lit(m, 4, 4) && lit(m, 6, 4) && lit(m, 5, 5), gaps: !lit(m, 5, 3) && !lit(m, 4, 5) && !lit(m, 6, 5), hBar: [2, 3, 4, 5, 6].every(X => lit(h, X, 5)) } });
  check(dev, 'The pixel M has true diagonals (a V meeting in the middle), unlike H', mh.v && mh.gaps && mh.hBar, JSON.stringify(mh));
  // toasts already on screen when a celebration opens wait too
  // ---- stage-up ----
  await E(() => { toast('Before celebration toast'); S.pop = 150; S.rs = 40; checkProgress() }); await p.waitForTimeout(250);
  check(dev, 'Toasts already showing are put away while it is open', await E(() => ![...document.querySelectorAll('.toast')].some(t => /Before celebration/.test(t.textContent))));
  const st = await E(() => { const c = document.getElementById('celeb'); return c && { title: !!c.querySelector('.ptitle'), sub: c.querySelector('.csub').textContent, cards: [...c.querySelectorAll('.ccard')].map(e => e.textContent), stage: S.stage } });
  check(dev, 'Stage-up to Settlement opens the chapter-complete celebration: title, what unlocked', st && st.title && st.stage === 2 && /Chapter 1 of 5 complete/.test(st.sub) && st.cards.some(t => /Relay Tower/.test(t)) && st.cards.some(t => /Mars can be colonized/.test(t)), JSON.stringify(st && { sub: st.sub, n: st.cards.length }));
  await E(() => { toast('Goal complete! Queued test'); modal('<h2>Queued window</h2><div class="row2"><button class="btn" id="qwB" data-close>OK</button></div>') });
  const q = await E(() => ({ toastNow: [...document.querySelectorAll('.toast')].some(t => /Queued test/.test(t.textContent)), modalVis: getComputedStyle(document.getElementById('modal')).visibility }));
  check(dev, 'During a celebration toasts wait and windows stay hidden', !q.toastNow && q.modalVis === 'hidden', JSON.stringify(q));
  await tap(30, 30);
  check(dev, 'A tap in the first moment does not close it', await E(() => window.__SC.celeb.open));
  await p.waitForTimeout(1300);
  const fw = await E(() => { const c = document.querySelector('#celeb .fx'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n });
  check(dev, 'Pixel fireworks are drawn', fw > 20, 'lit px ' + fw);
  await p.screenshot({ path: `${out}/g6-${dev}-stage.png` });
  // Share where files can be shared: the PNG goes to the share sheet
  await E(() => { window.__shared = null; navigator.canShare = () => true; navigator.share = async d => { window.__shared = { n: d.files.length, type: d.files[0].type, size: d.files[0].size, name: d.files[0].name, text: d.text }; const bm = await createImageBitmap(d.files[0]); window.__shared.w = bm.width; window.__shared.h = bm.height; const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const x = c.getContext('2d'); x.drawImage(bm, 0, 0); let bars = 0, n = 0; for (const X of [103, 106, 974, 977]) for (let Y = 275; Y < 885; Y += 5) { const q = x.getImageData(X, Y, 1, 1).data; n++; if (q[0] < 12 && q[1] < 14 && q[2] < 20) bars++ } window.__shared.bars = +(bars / n).toFixed(2) } });
  await E(() => document.getElementById('cShare').click()); await p.waitForFunction(() => window.__shared && window.__shared.w, null, { timeout: 8000 }).catch(() => { });
  const sh = await E(() => window.__shared);
  check(dev, 'Share sends a 1080x1350 PNG to the share sheet', sh && sh.type === 'image/png' && sh.w === 1080 && sh.h === 1350 && sh.size > 30000 && /first-light/.test(sh.name), JSON.stringify(sh));
  check(dev, 'The colony picture fills its frame (no dark bars at the sides)', sh && sh.bars <= .05, 'dark edge share ' + (sh && sh.bars));
  // no share sheet: it downloads
  await E(() => { delete navigator.canShare; navigator.canShare = undefined; navigator.share = undefined });
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), E(() => document.getElementById('cShare').click())]);
  const dlName = dl && dl.suggestedFilename();
  if (dl && dev === 'pc') await dl.saveAs(`${out}/g6-share-card.png`);
  check(dev, 'Without a share sheet the image downloads', dl && /\.png$/.test(dlName), dlName);
  await tap(30, 30);
  check(dev, 'Tap anywhere continues', await E(() => !window.__SC.celeb.open));
  await p.waitForFunction(() => [...document.querySelectorAll('.toast')].some(t => /Queued test/.test(t.textContent)), null, { timeout: 4000 }).catch(() => { });
  const after = await E(() => ({ toast: [...document.querySelectorAll('.toast')].some(t => /Queued test/.test(t.textContent)), modalVis: getComputedStyle(document.getElementById('modal')).visibility, open: document.getElementById('modal').style.display === 'flex' }));
  check(dev, 'After it closes the queued toast and window appear', after.toast && after.modalVis === 'visible' && after.open, JSON.stringify(after));
  await p.waitForTimeout(500); await E(() => document.getElementById('qwB').click()); await p.waitForTimeout(200);
  check(dev, 'The queued window still works (its button closes it)', await E(() => document.getElementById('modal').style.display !== 'flex'));
  // ---- a new planet ----
  await E(() => { S.cur = 1; renderAll(); paused = true; showColonize(1) }); await p.waitForTimeout(600);
  await E(() => document.getElementById('cY').click()); await p.waitForTimeout(1600);
  const pl = await E(() => { const c = document.getElementById('celeb'); return c && { sub: c.querySelector('.csub').textContent, glow: !!document.querySelector('.pl[data-p="1"].newpl'), col: S.pl[1].col } });
  check(dev, 'Colonizing Mars: the planet celebration ("Mars · Rare Metals") and its tab glows', pl && pl.col && pl.sub === 'Mars · Rare Metals' && pl.glow, JSON.stringify(pl));
  await p.screenshot({ path: `${out}/g6-${dev}-planet.png` });
  await p.waitForTimeout(1200); await tap(30, 30);
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
