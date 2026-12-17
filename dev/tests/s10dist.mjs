// Stage 4 part 3: districts. Usage: DEVS=phone,pc,hd,short node s10dist.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 900; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 90000; s.mi = 9000; s.pop = 100; s.stage = 3; s.hap = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); delete s.tut.district; s.pl[0].size = 8; let id = 1;
  const put = (x, y, t, e = {}) => (s.pl[0].grid[y * MW + x] = Object.assign({ t, l: 1, dis: 0, id: id++ }, e)); s.pl[0].grid.fill(null);
  put(0, 0, 'reactor', { l: 3 }); put(1, 0, 'reactor', { l: 3 });
  put(2, 2, 'hab'); put(3, 2, 'hab'); put(2, 3, 'hab'); put(3, 3, 'hab'); put(4, 2, 'hab'); put(4, 3, 'hab');      // a 3x2 block of homes
  put(0, 5, 'farm'); put(1, 5, 'oxy'); put(0, 6, 'oxy'); put(1, 6, 'farm');                                          // a farming square
  put(5, 5, 'hab'); put(6, 5, 'lab'); put(5, 6, 'hab'); put(6, 6, 'hab');                                            // mixed: no district
  s.nid = id + 5; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  const tick = n => E(n => { for (let k = 0; k < n; k++) { S.pop = 100; S.fo = S.ox = 999; tick(.1) } }, n);
  await E(() => { paused = true; window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 4 * TS; view.cy = TOP + 4 * TS; clampView() });
  await tick(2); await E(() => drawWorld && 0);
  await E(() => { paused = false }); await p.waitForTimeout(500);
  check(dev, 'Before Metropolis: no district tags on the map', await E(() => window.__SC.dist.hits.length === 0));
  const mis0 = await E(() => { const m = S.mis; S.stage = 4; S.mis = GOALS.findIndex(g => /district/.test(g[0])); return m }); await p.waitForTimeout(2600);   // the guide waits for the district goal (js/guides.js)
  const c = await E(() => ({ c: window.__SC.dist.distCands(0).map(q => q.k + '@' + q.i), hits: window.__SC.dist.hits.length, tut: window.__SC.v35.tut && window.__SC.v35.tut.id }));
  check(dev, 'At Metropolis: one residential square (the 3×2 block counts once), the farming square; the mixed square none', c.c.length === 2 && c.c.includes('res@' + (2 * MW + 2)) && c.c.includes('farm@' + (5 * MW)) && c.hits === 2, JSON.stringify(c));
  check(dev, 'The districts guide appears', c.tut === 'district', c.tut);
  await E(m => { S.mis = m }, mis0);   // back to the earlier goal: founding below must not complete (and pay) the district goal
  await E(() => { const b = document.getElementById('tutSkip'); b && b.click() }); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/d4-${dev}-tags.png` });
  // tap the residential tag
  const pt = await E(() => { const h = window.__SC.dist.hits.find(q => q[4].k === 'res'), r = wc.getBoundingClientRect(); const X = h[0] + h[2] / 2, Y = h[1] + h[3] / 2; return { x: r.left + (view.ox + X * view.s) * r.width / wc.width, y: r.top + (view.oy + Y * view.s) * r.height / wc.height } });
  if (touch) await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y);
  await p.waitForTimeout(600);
  const w = await E(() => document.getElementById('modal').style.display === 'flex' && document.getElementById('mbox').textContent);
  check(dev, 'Tapping the tag opens "Found a Residential District" with the cost', w && /Found a Residential District/.test(w) && /\+15% housing, \+3 happiness/.test(w), (w || '').slice(0, 60));
  await p.screenshot({ path: `${out}/d4-${dev}-found.png` });
  const f = await E(() => { paused = true; const c0 = calc().cap, h0 = hapBoost(), cr0 = S.cr, cost = window.__SC.dist.distCost(); document.getElementById('dY').click(); const cr1 = S.cr; for (let k = 0; k < 3; k++) { S.pop = 100; tick(.1) }
    const G = P().grid, ids = [2 * MW + 2, 2 * MW + 3, 3 * MW + 2, 3 * MW + 3].map(i => G[i].dst), other = [2 * MW + 4, 3 * MW + 4].map(i => G[i].dst); return { ids, other, paid: Math.round(cr0 - cr1), cost: cost.cr, cap: +(calc().cap - c0).toFixed(1), want: +(4 * B.hab.cap * .15).toFixed(1), hap: hapBoost() - h0, n: Object.keys(window.__SC.dist.list).length } });
  check(dev, 'Founded: the four homes are a district (+15% housing, +3 happiness), it cost the one-time price', f.ids.every(v => v && v === f.ids[0]) && f.other.every(v => !v) && f.paid === f.cost && Math.abs(f.cap - f.want) < .2 && f.hap === 3 && f.n === 1, JSON.stringify(f));
  check(dev, 'The leftover homes cannot form a second district with the same buildings', await E(() => !window.__SC.dist.distCands(0).some(q => q.k === 'res')));
  // farming district: +15% food and oxygen (on top of the neighbour bonus)
  const fm = await E(() => { const r0 = (() => { for (let k = 0; k < 3; k++) { S.pop = 100; tick(.1) } return S.rates.fo })(); window.__SC.dist.distFound(window.__SC.dist.distCands(0).find(q => q.k === 'farm')); for (let k = 0; k < 3; k++) { S.pop = 100; tick(.1) } const r1 = S.rates.fo; return { d: +(r1 - r0).toFixed(2), want: +(2 * B.farm.p.fo * 1.1 * .15).toFixed(2), adj: P().grid[5 * MW]._adjB } });
  check(dev, 'A Farming District: +15% food (on top of the +10% neighbour bonus)', Math.abs(fm.d - fm.want) < .05 && fm.adj === .1, JSON.stringify(fm));
  await E(() => { paused = false }); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/d4-${dev}-districts.png` }); await E(() => { paused = true });
  await E(() => openTile(2 * MW + 2)); await p.waitForTimeout(400);
  check(dev, "A member's window: \"Residential District\"", await E(() => /Residential District/.test(document.getElementById('mbox').textContent) && /Neighbour bonus/.test(document.getElementById('mbox').textContent) === false));
  await E(() => closeModal());
  // kept after a reload
  await E(() => { save() }); await p.reload(); await p.waitForTimeout(600); await p.evaluate(() => { window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(1200);
  const rl = await E(() => { paused = true; for (let k = 0; k < 2; k++) tick(.1); return Object.keys(window.__SC.dist.list).length });
  check(dev, 'Districts are kept after a reload', rl === 2, String(rl));
  // demolish one: dissolved
  const ds = await E(() => { P().grid[2 * MW + 3] = null; reindex(); for (let k = 0; k < 2; k++) tick(.1); return { n: Object.keys(window.__SC.dist.list).length, left: [2 * MW + 2, 3 * MW + 2, 3 * MW + 3].map(i => P().grid[i].dst || 0), t: [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|') } });
  check(dev, 'Demolishing one of the four dissolves the district (and says so)', ds.n === 1 && ds.left.every(v => !v) && /Residential District was dissolved/.test(ds.t), JSON.stringify(ds).slice(0, 120));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
