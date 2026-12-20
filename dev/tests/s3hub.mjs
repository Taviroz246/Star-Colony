// Groups 4 + 5 test: Market Stall, one Trade Hub per planet, level prices and offers, offer notifications, tracker,
// completion effects. Usage: DEVS=phone,pc,hd,short node s3hub.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 6000; s.mi = 600; s.stage = 0; s.pop = 30;
    s.tut = { extractor: 1, beam: 1 }; s.pl[0].size = 8; const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0 }, e));
    g.fill(null); put(1, 1, 'reactor', { l: 3 }); put(2, 1, 'hab', { l: 3 }); put(3, 1, 'hab', { l: 3 }); put(1, 2, 'farm', { l: 2 }); put(2, 2, 'oxy', { l: 2 }); put(5, 5, 'ext', { l: 2 }); put(4, 4, 'store', { l: 2, st: 150 });
    window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  const run = sec => E(s => { for (let k = 0; k < s * 10; k++) { S.pop = 30; S.fo = S.ox = 999; tick(.1) } }, sec);
  await E(() => { paused = true });
  // ---- Market Stall ----
  const st = await E(() => { const c = !!document.querySelector('.bb[data-t="stall"]'); const cr0 = calc(); sel = 'stall'; tileClick(1 * MW + 4); tileClick(2 * MW + 4); sel = null; renderBuild();
    const n = count('stall'); S.rates = {}; tick(.1); const r = S.rates.cr; P().grid[1 * MW + 4] = null; P().grid[2 * MW + 4] = null; tick(.1); return { card: c, n, dr: +(r - S.rates.cr).toFixed(2) } });
  check(dev, 'Market Stall is buildable from the start, many allowed, earns credits', st.card && st.n === 2 && st.dr >= 1.3, JSON.stringify(st));
  // ---- no offers before a Trade Hub ----
  await E(() => { S.stage = 1; renderBuild(); started = true; S.nextOffer = 0; window.__SC.auto.conTick() });
  check(dev, 'No offers before a Trade Hub exists', await E(() => S.offers.length === 0 && !S.nextOffer));
  // ---- one Trade Hub per planet ----
  const one = await E(() => { sel = 'market'; tileClick(3 * MW + 6); const first = !!P().grid[3 * MW + 6]; tileClick(5 * MW + 2); const second = !!P().grid[5 * MW + 2]; sel = null; renderBuild();
    return { first, second, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' | '), card: (document.querySelector('.bb[data-t="market"] .c') || {}).textContent } });
  check(dev, 'A second Trade Hub on the same planet is refused, with the reason', one.first && !one.second && /One Trade Hub per planet/.test(one.toast) && /Built/.test(one.card), JSON.stringify({ card: one.card }));
  // ---- the first offer arrives a little after the Trade Hub ----
  await E(() => window.__SC.auto.conTick()); const t0 = await E(() => ({ n: S.offers.length, next: S.nextOffer - S.t }));
  check(dev, 'The first offer is not instant (comes ~15 s after the Trade Hub)', t0.n === 0 && t0.next > 10 && t0.next <= 15, JSON.stringify(t0));
  await E(() => { S.t += 16; window.__SC.auto.conTick() }); await p.waitForTimeout(200);
  const arr = await E(() => ({ n: S.offers.length, isNew: !!S.offerNew, badge: (document.querySelector('#bMis .badge') || {}).textContent, ship: rockets.filter(r => r.land && r.pi === 0).length, toast: [...document.querySelectorAll('.toast')].some(t => /New offer at the Trade Hub/.test(t.textContent)) }));
  check(dev, 'New offer: trader ship lands, "!" flag, toast and Goals badge', arr.n === 1 && arr.isNew && arr.badge === '!' && arr.ship >= 1 && arr.toast, JSON.stringify(arr));
  await E(() => { window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 5 * TS; view.cy = TOP + 4 * TS; clampView(); paused = false }); await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/g5-${dev}-offer-arrives.png` }); await E(() => { paused = true });
  // opening the Trade Hub marks it seen; the offer list is there once
  await E(() => openTile(3 * MW + 6)); await p.waitForTimeout(500);
  check(dev, 'Opening the Trade Hub clears the "!"', await E(() => !S.offerNew && !document.querySelector('#bMis .badge')));
  await E(() => { S.offers[0].k = 'lq'; S.offers[0].need = 60; openTile(3 * MW + 6) }); await p.waitForTimeout(500);   // this part beams quartz in: make the offer a quartz one
  await E(() => document.querySelector('[data-cacc]').click()); await p.waitForTimeout(300); await E(() => closeModal()); await p.waitForTimeout(300);
  const tr = await E(() => { renderRes(); const t = document.getElementById('track'); return { on: t.classList.contains('on'), txt: t.textContent, bar: !!t.querySelector('.cbar') } });
  check(dev, 'Accepted contract shows in the Track panel with progress and timer', tr.on && tr.bar && /\d+:\d\d/.test(tr.txt), tr.txt.slice(0, 80));
  await p.screenshot({ path: `${out}/g5-${dev}-tracker.png` });
  // ---- completing it: burst, floating reward, ✓ in the tracker ----
  await E(() => { const id = P().grid[4 * MW + 4].id, h = P().grid[3 * MW + 6]; window.__SC.v35.reindex(); h.id = h.id || ++S.nid; window.__SC.v35.reindex(); S.beams = [{ f: id, t: h.id }]; P().grid[4 * MW + 4].st = 200 });
  const parts0 = await E(() => parts.length);
  await run(45); await E(() => { window.__SC.auto.conTick(); renderRes() }); await p.waitForTimeout(150);
  const done = await E(p0 => ({ cons: S.net.cons, float: [...document.querySelectorAll('.float')].map(f => f.textContent), parts: parts.length - p0, tick: (document.getElementById('track').textContent.match(/✓ Done/) || [])[0], toast: [...document.querySelectorAll('.toast')].some(t => /Contract complete/.test(t.textContent)) }), parts0);
  check(dev, 'Completing: floating "+credits" over the Trade Hub, crystal burst, toast, ✓ in the tracker', done.cons === 1 && done.float.some(f => /^\+\d/.test(f)) && done.parts >= 20 && done.tick && done.toast, JSON.stringify(done));
  await p.screenshot({ path: `${out}/g5-${dev}-complete.png` });
  await p.waitForTimeout(2800); await E(() => renderRes());
  check(dev, 'The ✓ disappears after a moment', await E(() => !/✓ Done/.test(document.getElementById('track').textContent)));
  // ---- prices by level ----
  const pr = await E(() => { const h = P().grid[3 * MW + 6], out = {}; for (const l of [1, 2, 3]) { h.l = l; S.lq = 100; tick(.1); const c0 = S.cr; window.__SC.v35.sellCrystal('lq', 10, l); out[l] = Math.round(S.cr - c0) } return out });
  check(dev, 'Trade Hub prices: level 2 +25%, level 3 +50%', pr[1] === 30 && pr[2] === 38 && pr[3] === 45, JSON.stringify(pr));
  // ---- offers by level: level 2 bigger, level 3 rare ones ----
  const of = await E(() => { const h = P().grid[3 * MW + 6], r = Math.random; Math.random = () => .01; h.l = 1; const a = window.__SC.auto.newOffer(); h.l = 2; const b2 = window.__SC.auto.newOffer(); S.stage = 2; h.l = 3; const c3 = window.__SC.auto.newOffer(); Math.random = r; h.l = 1; S.stage = 1; return { l1: a.need, l2: b2.need, l3: c3.rew } });
  check(dev, 'Level 2 offers are bigger, level 3 can be rare', of.l2 >= of.l1 * 1.4 && of.l3.rare === 1, JSON.stringify(of));
  // ---- old saves with extra Trade Hubs keep them ----
  const keep = await E(() => { const j = JSON.parse(JSON.stringify(saveData())); j.pl[0].grid[6 * MW + 6] = { t: 'market', l: 1, dis: 0 }; const s2 = upgradeSave(j); return s2.pl[0].grid.filter(g => g && g.t === 'market').length });
  check(dev, 'A save with two Trade Hubs on one planet keeps both', keep === 2, 'hubs ' + keep);
  // ---- a Trade Hub on another planet is allowed ----
  const mars = await E(() => { S.pl[1].col = true; S.cur = 1; renderAll(); paused = true; sel = 'market'; tileClick(1 * MW + 1); sel = null; const ok = !!P().grid[1 * MW + 1]; S.cur = 0; renderAll(); paused = true; return ok });
  check(dev, 'A Trade Hub on another planet is allowed', mars);
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
