// Stage 4 part 2: cross-planet effects + neighbour bonuses. Usage: DEVS=phone,pc,hd,short node s9links.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 900; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 900000; s.mi = 90000; s.pop = 200; s.stage = 5; s.circ = 200; s.rm = 900; s.ice = 900; s.mag = 900;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); delete s.tut.adjacency; s.pl[0].size = 8; let id = 1;
  for (const pi of [1, 2, 3, 4, 5, 6]) { s.pl[pi].col = true; s.pl[pi].size = 8 }
  const put = (pi, x, y, t, e = {}) => (s.pl[pi].grid[y * MW + x] = Object.assign({ t, l: 1, dis: 0, id: id++ }, e));
  s.pl[0].grid.fill(null); put(0, 1, 1, 'reactor', { l: 3 }); put(0, 2, 1, 'reactor', { l: 3 }); for (let x = 1; x < 7; x++) put(0, x, 7, 'hab', { l: 3 }); put(0, 1, 2, 'farm', { l: 3 }); put(0, 2, 2, 'oxy', { l: 3 });
  put(0, 5, 5, 'farm'); put(0, 4, 3, 'lab'); put(0, 5, 3, 'uni'); put(0, 4, 4, 'qins');
  s.nid = id + 5; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = true });
  const T = n => E(n => { for (let k = 0; k < n; k++) { S.pop = 200; S.hap = 70; S.fo = S.ox = 9999; tick(.1) } }, n);
  // ---- Mars farm: Bio-Spores fix the soil ----
  const mf = await E(() => { const G = S.pl[1].grid; G[2 * MW + 2] = { t: 'reactor', l: 3, dis: 0 }; const out = () => { for (let k = 0; k < 3; k++) { S.pop = 200; S.hap = 70; tick(.1) } return S.rates.fo };
    const r0 = out(); G[3 * MW + 3] = { t: 'farm', l: 1, dis: 0 }; reindex(); const r1 = out(); const g = G[3 * MW + 3]; g.feed = 8; g.fk = 'bio'; const r2 = out(); return { unfed: +(r1 - r0).toFixed(3), fed: +(r2 - r0).toFixed(3), base: B.farm.p.fo * .6, xm: +g._xm.toFixed(3) } });
  check(dev, 'Mars farm: unfed keeps the −40% (no new penalty); fed with Bio-Spores it loses the −40% and gets +25% (×2.08)', Math.abs(mf.unfed - mf.base) < .05 && Math.abs(mf.fed / mf.unfed - 1.25 / .6) < .05, JSON.stringify(mf));
  await E(() => { S.cur = 1; renderAll(); paused = true; P().grid[3 * MW + 3].feed = 0; for (let k = 0; k < 3; k++) tick(.1); openTile(3 * MW + 3) }); await p.waitForTimeout(500);
  const w1 = await E(() => document.getElementById('mbox').textContent);
  check(dev, 'Its window: "Bring Bio-Spores from Gaia: no −40%, +25% food"', /Bring Bio-Spores from Gaia: no −40%, \+25% food/.test(w1), w1.slice(0, 0));
  await p.screenshot({ path: `${out}/x-${dev}-mars-farm.png` });
  await E(() => { closeModal(); const g = P().grid[3 * MW + 3]; g.feed = 8; g.fk = 'bio'; for (let k = 0; k < 3; k++) tick(.1); openTile(3 * MW + 3) }); await p.waitForTimeout(400);
  check(dev, 'Fed: "Soil fixed with Bio-Spores from Gaia ✓"', await E(() => /Soil fixed with Bio-Spores from Gaia ✓/.test(document.getElementById('mbox').textContent)));
  await E(() => closeModal());
  // ---- Io Magma Tap cooled with Cryo Ice from Europa, end to end through Orbital Relays ----
  const io = await E(() => { const E2 = S.pl[2].grid, I = S.pl[3].grid; let d = null; for (let y = 0; y < 8 && d === null; y++)for (let x = 0; x < 8; x++)if (isDepo(3, x, y) && !isVent(3, y * MW + x)) { d = y * MW + x; break }
    I[d] = { t: 'magx', l: 1, dis: 0 }; const [dx, dy] = tileXY(d); let o = null; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [2, 0], [0, 2]]) { const j = (dy + c) * MW + dx + a; if (dx + a >= 0 && dy + c >= 0 && dx + a < 8 && dy + c < 8 && !I[j] && !isVent(3, j) && !isDepo(3, dx + a, dy + c)) { o = j; break } }
    I[o] = { t: 'orb', l: 1, dis: 0 }; E2[4 * MW + 4] = { t: 'store', l: 3, dis: 0, st: 300 }; E2[4 * MW + 5] = { t: 'orb', l: 1, dis: 0 }; reindex();
    S.beams.push({ f: E2[4 * MW + 4].id, t: E2[4 * MW + 5].id }); S.olinks.push({ f: E2[4 * MW + 5].id, t: I[o].id });
    S.cur = 3; renderAll(); paused = true; beamStart(o); tileClick(d); const linked = S.beams.some(b => b.f === I[o].id && b.t === I[d].id);
    window.__io = { d, o }; I[d].buf = 0; return { linked } });
  check(dev, 'Europa → Io: an Io Orbital Relay can beam into a Magma Tap', io.linked, JSON.stringify(io));
  const iorate = await E(() => { const g = S.pl[3].grid[window.__io.d]; const rate = () => { for (let k = 0; k < 4; k++) { S.pop = 200; S.hap = 70; g.buf = 0; tick(.1) } return g._rate };
    const r0 = rate(), e0 = (() => { const c = calc(); return c.enP })(); for (let k = 0; k < 120; k++) { S.pop = 200; S.hap = 70; g.buf = 0; tick(.1) } const r1 = rate(), e1 = calc().enP; return { r0: +r0.toFixed(3), r1: +r1.toFixed(3), fk: g.fk, fed: g._fed, en: +(e1 - e0).toFixed(2), magEn: B.magx.en * enMod(3) * .5 } });
  check(dev, 'Cooled with Cryo Ice the Magma Tap mines and powers +50% (unfed: 100%, no penalty)', iorate.fed && iorate.fk === 'ice' && Math.abs(iorate.r1 / iorate.r0 - 1.5) < .03 && Math.abs(iorate.en - iorate.magEn) < .2, JSON.stringify(iorate));
  // ---- Titan reactor + Cloud Sulfur: +50% ----
  const ti = await E(() => { const G = S.pl[4].grid; G[2 * MW + 2] = { t: 'reactor', l: 1, dis: 0 }; reindex(); const g = G[2 * MW + 2]; const en = () => { for (let k = 0; k < 3; k++) { S.pop = 200; tick(.1) } return calc().enP };
    const a = en(); g.feed = 8; g.fk = 'sulf'; const b2 = en(); const base = B.reactor.en * enMod(4); return { gain: +((b2 - a) / base).toFixed(3) } });
  check(dev, 'Titan Fusion Reactor fed Cloud Sulfur from Venus: +50% energy', Math.abs(ti.gain - .5) < .02, JSON.stringify(ti));
  // ---- Cargo Port + Graviton Ore: colony ships −25% ----
  const cg = await E(() => { S.pl[5].col = false; const G = S.pl[0].grid; G[6 * MW + 6] = null; const M = S.pl[1].grid; M[5 * MW + 5] = { t: 'cargo', l: 1, dis: 0 }; reindex(); const c0 = shipCost(PLANETS[5]).cr; const g = M[5 * MW + 5]; g.feed = 8; g.fk = 'grav'; for (let k = 0; k < 3; k++) { S.pop = 200; tick(.1) } return { c0, c1: shipCost(PLANETS[5]).cr, full: PLANETS[5].cost.cr } });
  check(dev, 'Graviton Ore in a Cargo Port: colony ships cost 25% less', cg.c0 === cg.full && cg.c1 === Math.ceil(cg.full * .75), JSON.stringify(cg));
  await E(() => { S.cur = 5; renderAll(); paused = true; showColonize(5) }); await p.waitForTimeout(500);
  check(dev, 'The colony ship window shows the discount', await E(() => /Graviton Ore in a Cargo Port: 25% off/.test(document.getElementById('mbox').textContent)));
  await E(() => { closeModal(); S.cur = 0; renderAll(); paused = true });
  // ---- neighbour bonuses ----
  const ad = await E(() => { for (let k = 0; k < 3; k++) { S.pop = 200; tick(.1) } const G = P().grid, f = i => +(G[i]._adj || 1).toFixed(2); return { farm: f(2 * MW + 1), oxy: f(2 * MW + 2), lab: f(3 * MW + 4), lone: f(5 * MW + 5), L: G[3 * MW + 4]._adjL } });
  check(dev, 'Farm next to O2 Generator: +10% both; Lab next to Academy and Institute: +20% (counted once); a lone farm: none', ad.farm === 1.1 && ad.oxy === 1.1 && ad.lab === 1.2 && ad.lone === 1, JSON.stringify(ad));
  const mn = await E(() => { const G = P().grid; let d = null; for (let y = 0; y < 8 && d === null; y++)for (let x = 0; x < 8; x++)if (isDepo(0, x, y) && !G[y * MW + x]) { d = y * MW + x; break } G[d] = { t: 'ext', l: 1, dis: 0 }; reindex();
    const rate = () => { for (let k = 0; k < 3; k++) { S.pop = 200; G[d].buf = 0; tick(.1) } return G[d]._rate }; const r0 = rate(); const [x, y] = tileXY(d); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => (y + c) * MW + x + a).find(j => !G[j] && !isDepo(0, j % MW, Math.floor(j / MW)) && j % 20 < 8 && Math.floor(j / MW) < 8);
    G[nb] = { t: 'store', l: 1, dis: 0, st: 0 }; reindex(); const r1 = rate(); return { r: +(r1 / r0).toFixed(3) } });
  check(dev, 'Extractor next to a Storage mines +20%', Math.abs(mn.r - 1.2) < .02, JSON.stringify(mn));
  const hp = await E(() => { const c0 = calc().cap; const G = P().grid; G[6 * MW + 2] = { t: 'park', l: 1, dis: 0 }; reindex(); for (let k = 0; k < 3; k++) { S.pop = 200; tick(.1) } const c1 = calc().cap; return { gain: +(c1 - c0).toFixed(1), per: B.hab.cap * LM[3] * .1 } });
  check(dev, 'A Bio Dome Park lifts the homes beside it (+10% housing each)', hp.gain > 0 && Math.abs(hp.gain / hp.per - Math.round(hp.gain / hp.per)) < .05, JSON.stringify(hp));
  // placing: labels and lines
  await E(() => { sel = 'oxy'; renderBuild(); paused = false; window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 4 * TS; view.cy = TOP + 5 * TS; clampView() }); await p.waitForTimeout(2600);
  const pl = await E(() => ({ g: window.__SC.links.adjGain(0, 6 * MW + 5, 'oxy'), n: window.__SC.links.adjGain(0, 0 * MW + 7, 'oxy'), tut: window.__SC.v35.tut && window.__SC.v35.tut.id }));
  check(dev, 'Placing an O2 Generator beside the lone farm shows "+20%" (10% for it, 10% for the farm); elsewhere nothing', pl.g.pts === 20 && pl.n.pts === 0, JSON.stringify(pl).slice(0, 120));
  check(dev, 'The neighbour-bonus guide appears while placing', pl.tut === 'adjacency', pl.tut);
  await p.screenshot({ path: `${out}/x-${dev}-placing.png` });
  await E(() => { const b = document.getElementById('tutSkip'); b && b.click() });
  const bc = await E(() => { {const q=document.getElementById('bcQ');if(q&&!document.getElementById('bcard').classList.contains('open'))q.click()} return document.getElementById('bcard') && document.getElementById('bcard').textContent });
  check(dev, 'Building card: "Next to Hydro Farm: +10%"', /Next to Hydro Farm: \+10%/.test(bc || ''), (bc || '').slice(0, 60));
  await E(() => { sel = null; renderBuild(); paused = true; openTile(2 * MW + 1) }); await p.waitForTimeout(400);
  check(dev, 'Its window: "Neighbour bonus +10% · O2 Generator +10%"', await E(() => /Neighbour bonus \+10%/.test(document.getElementById('mbox').textContent)));
  await p.screenshot({ path: `${out}/x-${dev}-window.png` });
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
