// 4.0.2: the docked building card on phone is a one-line chip at the top of the map (never on the tiles being placed on),
// tap it for the whole card, tap it again or the map to close; PC keeps the card at the bottom right.
// Usage: node s27chip.mjs <gameDir> <outDir>
import { serve, browser, open, startWith, DEV } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
DEV.small = [{ width: 360, height: 740 }, 3, true];
// the "placing on phone" scenario: short of energy and workers, 120 credits
const SETUP = () => { const s = devSettlement(); window.__SC.S = s; S = s; s.cr = 120; s.music = false; s.sfx = false; s.nextEv = 1e9; s.vNext = 1e9; s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1; return s };
const SHORT = () => { const g = S.pl[0].grid; for (let i = 0; i < g.length && calc().enP - calc().enC > -3; i++) if (g[i] && B[g[i].t].en > 0) g[i] = null; reindex(); S.pop = Math.min(S.pop, 12); S._c = calc(); renderAll() };
const R = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } }, sel);
// client position of an empty tile in the middle of the visible map (below the chip)
const FREE = () => { const gw = document.getElementById('gridwrap').getBoundingClientRect(), [a0, b0] = toCv(0, 0), [a1, b1] = toCv(100, 100), sx = (a1 - a0) / 100, sy = (b1 - b0) / 100, P = S.pl[0], n = P.size, c = [];
  for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) { const i = ty * MW + tx; if (P.grid[i] || isDepo(0, tx, ty)) continue; const qx = view.ox + (tx * TS + TS / 2) * view.s, qy = view.oy + (TOP + ty * TS + TS / 2) * view.s, x = (qx - a0) / sx, y = (qy - b0) / sy;
    if (x > gw.left + 20 && x < gw.right - 60 && y > gw.top + 50 && y < gw.bottom - 20) c.push({ i, x, y, d: Math.hypot(x - (gw.left + gw.width / 2), y - (gw.top + gw.height / 2)) }) }
  c.sort((u, v) => u.d - v.d); return c[0] || null };
for (const dev of ['phone', 'small', 'pc']) {
  const { ctx, p } = await open(b, url, dev); const phone = dev !== 'pc';
  await startWith(p, SETUP); await p.evaluate(SHORT); await p.evaluate(() => { sel = 'lab'; renderBuild(); bcardShow() }); await p.waitForTimeout(400);
  const gw = await R(p, '#gridwrap'), c = await R(p, '#bcard');
  if (phone) {
    const q = await R(p, '#bcQ'), info = await p.evaluate(() => { const q = document.getElementById('bcQ'); return { chip: document.getElementById('bcard').classList.contains('chip'), over: q.scrollWidth > q.clientWidth + 1, neg: !!q.querySelector('.bcost .neg'), bad: !!q.querySelector('.bqe.bad'), txt: q.textContent.replace(/\s+/g, ' '), hint: getComputedStyle(document.getElementById('modehint')).display, clock: getComputedStyle(document.getElementById('clock')).display } });
    check(dev, 'chip: one line at the top of the map, inside it, at most 36 px high', info.chip && c.y >= gw.y && c.y - gw.y <= 8 && c.h <= 36 && c.x >= gw.x && c.r <= gw.r + 1, JSON.stringify({ c, gw }));
    check(dev, '…nothing is cut off sideways, the cost is red (cannot pay) and the effect is red (short of energy / workers)', !info.over && info.neg && info.bad, info.txt);
    check(dev, '…the "Building: X · Track" hint and the Day clock are hidden while it shows', info.hint === 'none' && info.clock === 'none', JSON.stringify({ h: info.hint, c: info.clock }));
    await p.screenshot({ path: `${out}/${dev}-chip.png` });
    // the top row of tiles can always be moved (or is centred) below the chip, at every zoom
    const rows = await p.evaluate(() => { const c = document.getElementById('bcQ').getBoundingClientRect().bottom, [a0, b0] = toCv(0, 0), [a1, b1] = toCv(100, 100), sy = (b1 - b0) / 100, out = [];
      const y0 = () => (view.oy + TOP * view.s - b0) / sy;   // client y of the top edge of row 0
      const keep = { z: view.z, cx: view.cx, cy: view.cy };
      out.push({ z: 'default', y: y0(), chip: c });
      for (const z of zoomSteps()) { view.z = z; view.cy = -1e9; clampView(); out.push({ z, y: y0(), chip: c }) }
      const n0 = S.pl[0].size; S.pl[0].size = 40; for (const z of zoomSteps()) { view.z = z; view.cy = -1e9; clampView(); out.push({ z: 'big' + z, y: y0(), chip: c }) }   // a 40-wide map: less room above it
      S.pl[0].size = n0; Object.assign(view, keep); clampView(); return out });
    check(dev, 'top row of tiles is never stuck under the chip (default view and panned to the top at every zoom)', rows.every(r => r.y >= r.chip - 1), JSON.stringify(rows.map(r => [typeof r.z === 'number' ? +r.z.toFixed(2) : r.z, Math.round(r.y), Math.round(r.chip)])));

    // open: tap the chip
    await p.touchscreen.tap(q.x + 30, q.y + q.h / 2); await p.waitForTimeout(300);
    const o = await p.evaluate(() => ({ open: document.getElementById('bcard').classList.contains('open'), n: document.getElementById('bcard').getBoundingClientRect().height, track: !!document.getElementById('bcTrack'), built: S.pl[0].grid.filter(Boolean).length }));
    check(dev, 'tap the chip: the whole card opens (with Track) and nothing is built', o.open && o.n > c.h + 40 && o.track, JSON.stringify(o)); await p.screenshot({ path: `${out}/${dev}-chip-open.png` });
    await p.touchscreen.tap(q.x + 30, q.y + q.h / 2); await p.waitForTimeout(300);
    check(dev, 'tap the chip again: it closes', await p.evaluate(() => !document.getElementById('bcard').classList.contains('open')));
    // open, then tap the map: closes and builds nothing; the next tap builds
    await p.touchscreen.tap(q.x + 30, q.y + q.h / 2); await p.waitForTimeout(300);
    await p.evaluate(() => { sel = 'solar'; S.cr = 5000; renderBuild(); bcardShow() }); await p.waitForTimeout(300);
    check(dev, 'choosing another building closes the card (it starts as a chip again)', await p.evaluate(() => !document.getElementById('bcard').classList.contains('open')));
    await p.touchscreen.tap((await R(p, '#bcQ')).x + 30, q.y + q.h / 2); await p.waitForTimeout(300);
    const t1 = await p.evaluate(FREE), n0 = await p.evaluate(() => S.pl[0].grid.filter(Boolean).length); await p.touchscreen.tap(t1.x, t1.y); await p.waitForTimeout(400);
    const n1 = await p.evaluate(() => ({ n: S.pl[0].grid.filter(Boolean).length, open: document.getElementById('bcard').classList.contains('open') }));
    check(dev, 'open card + tap on the map: the card closes and nothing is built', n1.n === n0 && !n1.open, JSON.stringify({ n0, ...n1 }));
    await p.waitForTimeout(600); await p.touchscreen.tap(t1.x, t1.y); await p.waitForTimeout(500);
    check(dev, 'the next tap on the same tile builds (the chip does not cover it)', await p.evaluate(i => !!S.pl[0].grid[i], t1.i), `tile ${t1.i} at ${Math.round(t1.x)},${Math.round(t1.y)}`);
    // ✕ cancels
    await p.evaluate(() => { sel = 'lab'; renderBuild(); bcardShow() }); await p.waitForTimeout(300); const x = await R(p, '#bcX'); await p.touchscreen.tap(x.x + x.w / 2, x.y + x.h / 2); await p.waitForTimeout(300);
    check(dev, '✕ cancels the selection and the chip goes away', await p.evaluate(() => sel === null && getComputedStyle(document.getElementById('bcard')).display === 'none' && getComputedStyle(document.getElementById('clock')).display !== 'none'));
    // amber: the same Lab when it only just fits (energy left over under 2), and the colours
    const am = await p.evaluate(() => { const c = calc(), e = effectOf("lab", 0, true), k = B.lab.en, pop0 = S.pop; S.pop = 999; S._c = { ...c, enP: c.enC - k + 1 }; const w = effectOf('lab', 0, true); const o = effectOf("solar", 0, true); S._c = null; S.pop = pop0;
      const el = document.createElement('span'); el.className = 'amb'; document.querySelector('#bcard').classList.add('chip'); document.querySelector('#bcard').appendChild(el); const col = getComputedStyle(el).color; el.remove(); return { short: e.bad, warn: w.warn, amb: /class="amb"/.test(w.html), badW: w.bad, ok: !o.bad && !o.warn, col } });
    check(dev, 'colours: short = red, just fits = amber (orange), a producer is neither', am.short && am.warn && am.amb && !am.badW && am.ok && am.col === 'rgb(251, 146, 60)', JSON.stringify(am));
    // red guide: a disaster banner pushes the chip under it
    await p.evaluate(() => { sel = 'lab'; renderBuild(); S._dz = { k: 'meteor', pi: 0, c: 0, tiles: [], at: S.t + 30 }; dzBanner(); bcardShow() }); await p.waitForTimeout(500);
    const dz = await p.evaluate(() => { const d = document.getElementById('dwarn').getBoundingClientRect(), c = document.getElementById('bcard').getBoundingClientRect(); return { dB: d.bottom, cT: c.top, show: getComputedStyle(document.getElementById('dwarn')).display } });
    check(dev, 'a disaster warning banner and the chip do not overlap', dz.show === 'none' || dz.cT >= dz.dB - 1, JSON.stringify(dz)); await p.screenshot({ path: `${out}/${dev}-chip-warning.png` });
  } else {
    const info = await p.evaluate(() => { const c = document.getElementById('bcard'), r = c.getBoundingClientRect(), g = document.getElementById('gridwrap').getBoundingClientRect(); return { chip: c.classList.contains('chip'), bottomRight: r.bottom > g.bottom - 20 && r.right > g.right - 100, rows: c.querySelectorAll('.bl').length, mh: getComputedStyle(document.getElementById('modehint')).display } });
    check(dev, 'PC keeps the full docked card at the bottom right and the Building hint', !info.chip && info.bottomRight && info.rows >= 2 && info.mh !== 'none', JSON.stringify(info)); await p.screenshot({ path: `${out}/${dev}-card.png` });
  }
  check(dev, 'no page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | ')); await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
