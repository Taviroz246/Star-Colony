// Stage 6b part 3: rare minerals (finds in the rings, mining at a quarter rate, beams, selling), planet boosts,
// Gate/megaproject costs, guides, saving; and how many finds each ring has and how long the test player takes to
// clear and collect each ring.
// Usage: DEVS=phone,pc,hd,short node s22rare.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// Galactic Hub (every ring open); Luna 12x12, and colonies on every planet for the boosts
const SETUP = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 6, cr: 1e6, mi: 1e5, rs: 1e5, fo: 1e4, ox: 1e4, music: false, sfx: false, nextEv: 1e9, vNext: 1e9, pop: 30 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); for (const k of ['rareDep', 'wreck', 'boost']) s.tut[k] = 0;
  for (let pi = 0; pi < 9; pi++) { const p = s.pl[pi]; p.col = true; p.size = 12; p.grid[START] = { t: 'hab', l: 1, dis: 0 } }
  s.pl[7].plat = {}; for (const i of around(7, START, 2)) s.pl[7].plat[i] = 1;
  window.__SC.S = s };
const T = (x, y) => y * 40 + x;
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y) };
  const look = (x, y) => E(([x, y]) => { followOn = false; view.z = startScale(); view.cx = x * TS + TS / 2; view.cy = TOP + y * TS; clampView() }, [x, y]);
  const tapTile = async (x, y) => { await look(x, y); await p.waitForTimeout(250); const r = await E(i => { const q = tileRect(i); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, T(x, y)); await tap(r.x, r.y) };
  const tuts = new Set(); const tutDone = async () => { const id = await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id); if (id) { tuts.add(id); await E(() => tutClose(true)); await p.waitForTimeout(150) } return id };
  const R = () => E(() => window.__SC.rare);
  await startWith(p, SETUP);
  await E(() => { S.cur = 0; renderAll() });
  // ---- the minerals ----
  const mn = await E(() => { const X = window.__SC.rare; return { n: X.RARE.length, names: X.RARE.map(k => RN[k]).join(','), icons: X.RARE.every(k => I[k] && I[k].length > 50), sell: X.RARE.every(k => SELL[k] === 40), before: X.finds(0) === null } });
  check(dev, 'Nine rare minerals, one per planet, with names, icons and a high price (40 credits); no finds before the world opens', mn.n === 9 && mn.icons && mn.sell && mn.before && /Moonsilver,Ember Garnet,Abyss Pearl,Lava Glass,Haze Amber,Verdant Jade,Void Iron,Acid Topaz,Twilight Opal/.test(mn.names), JSON.stringify(mn));
  // ---- Explore: the world opens, finds are laid out ----
  await E(() => document.getElementById('bExpl').click()); await p.waitForTimeout(4400); await tutDone();
  const lay = await E(() => { const X = window.__SC.rare, w = window.__SC.world, F = X.finds(0), per = {}; let bad = 0;
    for (const f of F.L) { const k = f.r + f.k; per[k] = (per[k] || 0) + 1; if (w.ringOf(f.x, f.y) !== f.r || window.__SC.v35.DEPOS[0].has(f.x + ',' + f.y)) bad++ }
    // spread: the largest gap in angle between finds of one ring
    const gaps = [1, 2, 3, 4].map(r => { const a = F.L.filter(f => f.r === r).map(f => Math.atan2(f.y - 19.5, f.x - 19.5)).sort((x, y) => x - y); let g = 0; for (let j = 0; j < a.length; j++) g = Math.max(g, ((a[(j + 1) % a.length] - a[j]) + 2 * Math.PI) % (2 * Math.PI)); return Math.round(g * 180 / Math.PI) });
    const hid = [1, 2, 3, 4].map(r => F.L.filter(f => f.r === r && f.hid).length);
    return { per, bad, gaps, hid, same: JSON.stringify(X.finds(0).L) === JSON.stringify((delete X.FD[0], X.finds(0)).L) } });
  const want = { d: [1, 1, 2, 2], w: [2, 2, 3, 3], s: [5, 6, 6, 7] }; const per = lay.per;
  const counts = [1, 2, 3, 4].every(r => ['d', 'w', 's'].every(k => (per[r + k] || 0) === want[k][r - 1]));
  check(dev, 'Finds in every ring: more further out (deposits 1/1/2/2, wrecks 2/2/3/3, crystals 5/6/6/7), spread around it, some hidden, the same every time', counts && lay.bad === 0 && lay.gaps.every(g => g < 110) && lay.hid.every(n => n >= 1) && lay.same, JSON.stringify(lay));
  // ---- a stray crystal: walk over it ----
  const S1 = await E(() => window.__SC.rare.finds(0).L.filter(f => f.r === 1 && f.k === 's' && !f.hid).map(f => [f.x, f.y, Math.hypot(f.x - window.__SC.explore.AST.x, f.y - window.__SC.explore.AST.y)]).sort((a, b) => a[2] - b[2])[0]);
  const m0 = await E(() => S.msil);
  await tapTile(S1[0], S1[1]); for (let k = 0; k < 40; k++) { await p.waitForTimeout(150); if (await E(() => S.msil) > m0) break }
  const st1 = await E(([x, y]) => ({ m: S.msil, st: window.__SC.rare.PF(0)[y * 40 + x] }), S1);
  check(dev, 'Tap a stray crystal: the astronaut walks over it and picks it up (+4 Moonsilver)', st1.m === m0 + 4 && st1.st === 2, JSON.stringify(st1));
  await p.waitForTimeout(300); await p.screenshot({ path: `${out}/r-${dev}-stray.png` });
  // ---- a wreck: tap it, it walks next to it and searches it ----
  await tutDone();
  const W1 = await E(() => window.__SC.rare.finds(0).L.filter(f => f.r === 1 && f.k === 'w').map(f => [f.x, f.y, Math.hypot(f.x - window.__SC.explore.AST.x, f.y - window.__SC.explore.AST.y)]).sort((a, b) => a[2] - b[2])[0]);
  await E(([x, y]) => window.__SC.world.clearMist(0, x, y, 1), W1); await p.waitForTimeout(2500); await tutDone();   // the wreck guide shows first
  const w0 = await E(([x, y]) => { const X = window.__SC.explore, R = window.__SC.rare; return { cr: S.cr, mi: S.mi, m: S.msil, walk: walkable(0, x, y), seen: R.shown(0, R.findAt(0, x, y)) } }, W1);
  await tapTile(W1[0], W1[1]); for (let k = 0; k < 40; k++) { await p.waitForTimeout(150); if (await E(([x, y]) => window.__SC.rare.PF(0)[y * 40 + x] === 2, W1)) break }
  const w1 = await E(([x, y]) => { const a = window.__SC.explore.AST; return { cr: S.cr, mi: S.mi, m: S.msil, st: window.__SC.rare.PF(0)[y * 40 + x], d: Math.hypot(a.x - x, a.y - y), toast: document.getElementById('toast').textContent } }, W1);
  check(dev, 'A wreck blocks the way; tap it: the astronaut walks next to it and searches it (+1,500 credits, +300 minerals, +8 Moonsilver)', w0.seen && w0.walk === false && w1.st === 2 && w1.d <= 1.6 && Math.round(w1.cr - w0.cr) >= 1500 && Math.round(w1.mi - w0.mi) >= 300 && w1.m === w0.m + 8, JSON.stringify({ w0, w1 }));
  await p.waitForTimeout(1500); await tutDone();
  // ---- a hidden crystal shows only up close ----
  const H = await E(() => { const X = window.__SC.rare, f = X.finds(0).L.find(f => f.r === 1 && f.k === 's' && f.hid); window.__SC.world.clearMist(0, f.x, f.y, 2); return [f.x, f.y, X.shown(0, f)] });
  await E(([x, y]) => window.__SC.explore.walkTo(x + 1 < 40 && window.__SC.explore.walkable(0, x + 1, y) ? x + 1 : x - 1, y), H);
  for (let k = 0; k < 50; k++) { await p.waitForTimeout(150); if (await E(([x, y]) => window.__SC.rare.PF(0)[y * 40 + x] >= 1, H)) break }
  const h1 = await E(([x, y]) => window.__SC.rare.PF(0)[y * 40 + x], H);
  check(dev, 'A hidden crystal: not shown while the mist is clear but the astronaut is far; it shows when the astronaut comes close', H[2] === false && h1 >= 1, JSON.stringify([H, h1]));
  // ---- a rare deposit: found when its ground opens ----
  await tutDone();
  const D1 = await E(() => { const f = window.__SC.rare.finds(0).L.find(f => f.r === 1 && f.k === 'd'); return [f.x, f.y] });
  await E(([x, y]) => { const X = window.__SC.explore; for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1]]) if (X.walkable(0, x + dx, y + dy)) { X.walkTo(x + dx, y + dy); return } }, D1);
  for (let k = 0; k < 50; k++) { await p.waitForTimeout(150); if (await E(([x, y]) => window.__SC.rare.PF(0)[y * 40 + x] >= 1, D1)) break }
  await p.waitForTimeout(1200);
  const d1 = await E(([x, y]) => ({ st: window.__SC.rare.PF(0)[y * 40 + x], key: depKey(0, x, y), isDep: isDepo(0, x, y) }), D1);
  check(dev, 'A rare deposit: "Found!" when the mist over it clears; it now counts as a deposit (key R…)', d1.st === 1 && d1.key === `R${D1[0]},${D1[1]}` && d1.isDep, JSON.stringify(d1));
  await look(D1[0], D1[1]); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/r-${dev}-deposit.png` });
  const t1 = await tutDone();
  check(dev, 'Guides: "Rare deposits" and "Wrecks and stray crystals" appeared', tuts.has('rareDep') && tuts.has('wreck'), [...tuts].join());
  // ---- build an Extractor on it (taps), back in build mode ----
  await E(() => window.__SC.explore.exitExplore(true)); await p.waitForTimeout(200);
  await E(() => { sel = 'ext'; renderBuild() }); await tapTile(D1[0], D1[1]); await p.waitForTimeout(300);
  const ex = await E(([x, y]) => { const g = P().grid[y * 40 + x]; sel = null; renderBuild(); return g && g.t }, D1);
  check(dev, 'A Crystal Extractor can be built on the found rare deposit', ex === 'ext', ex);
  // building on a wreck that hasn't been searched is refused
  const W2 = await E(() => { const R = window.__SC.rare, f = R.finds(0).L.find(f => f.k === 'w' && R.PF(0)[f.i] !== 2 && !f.hid && f.r === 2); window.__SC.world.clearMist(0, f.x, f.y, 1); return [f.x, f.y] });
  await E(() => { sel = 'solar'; renderBuild(); document.getElementById('toast').innerHTML = '' }); await tapTile(W2[0], W2[1]); await p.waitForTimeout(250);
  const w2 = await E(([x, y]) => { const g = P().grid[y * 40 + x]; sel = null; renderBuild(); return { g: !!g, t: document.getElementById('toast').textContent } }, W2);
  check(dev, 'Nothing can be built on a wreck before it is searched', !w2.g && /search it in Explore first/.test(w2.t), JSON.stringify(w2));
  // ---- the planet boost in the planet card ----
  await E(() => { S.msil = 500; S.mis = GOALS.findIndex(g => /Planet Boost/.test(g[0])); renderRes() }); await p.waitForTimeout(2500);
  const tb = await tutDone();
  check(dev, 'The "Planet boosts" guide appears once there is enough for one', tuts.has('boost'), [...tuts].join());
  await E(() => planetInfo(0)); await p.waitForTimeout(300);
  const pc0 = await E(() => { const b = document.getElementById('pbBuy'), t = document.getElementById('mbox').textContent; return { t: t.slice(0, 600), fits: b && b.scrollWidth <= b.clientWidth + 1, land: /12×12 land · world 40×40/.test(t) } });
  check(dev, 'Planet card: rare mineral, what has been found, the boost and its button (fits); land shows the colony and the world', /Rare mineral/.test(pc0.t) && /Moonsilver500 held/.test(pc0.t) && /deposits \d\/6/.test(pc0.t) && /Planet boost · level 0\/3/.test(pc0.t) && /Next: Storages on Luna hold \+10%/.test(pc0.t) && pc0.fits && pc0.land, JSON.stringify(pc0));
  await p.screenshot({ path: `${out}/r-${dev}-card.png` });
  const bb = await E(() => { document.getElementById('pbBuy').scrollIntoView({ block: 'center' }); const q = document.getElementById('pbBuy').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
  await E(() => { modalAt = -1e9 }); await tap(bb.x, bb.y); await p.waitForTimeout(300);
  const pb1 = await E(() => ({ L: window.__SC.rare.pbL(0), m: S.msil, t: document.getElementById('mbox').textContent.slice(0, 500) }));
  check(dev, 'Buying a boost: level 1 for 40 Moonsilver; the card shows the new level', pb1.L === 1 && pb1.m === 460 && /level 1\/3/.test(pb1.t) && /Storages on Luna hold \+10%/.test(pb1.t), JSON.stringify(pb1));
  await E(() => closeModal());
  // ---- the chips row ----
  const chip = await E(() => !!document.querySelector('#uniq [data-k="msil"]'));
  check(dev, 'The rare mineral shows in the crystal chips row', chip);
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  if (!once) { once = true;
    // ---- mining: a quarter of the usual rate; beams; never lost; sold ----
    const mine = await E(([x, y]) => { const p0 = S.pl[0], i = y * 40 + x, g = p0.grid[i]; reindex();
      // a normal Extractor on an ordinary deposit, for the rate
      const D = [...window.__SC.v35.DEPOS[0]].map(k => k.split(',').map(Number)).find(([a, b]) => !p0.grid[b * 40 + a] && window.__SC.world.isOpen(0, b * 40 + a)); const j = D[1] * 40 + D[0]; p0.grid[j] = { t: 'ext', l: 1, dis: 0 }; reindex();
      for (let k = 0; k < 10; k++) tick(.1); const rr = g._rate, rn = p0.grid[j]._rate;
      // beamed to a Research Lab: it can't take it, so it stays in the Extractor
      const free = (r) => { for (let d = 1; d <= r; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const q = (y + dy) * 40 + x + dx; if (!p0.grid[q] && window.__SC.world.isOpen(0, q) && !isDepo(0, x + dx, y + dy) && !window.__SC.rare.findAt(0, x + dx, y + dy)) return q } };
      const lab = free(3); p0.grid[lab] = { t: 'lab', l: 1, dis: 0 }; reindex(); S.beams.push({ f: g.id, t: p0.grid[lab].id });
      for (let k = 0; k < 80; k++) tick(.1); const held = g.rb, m1 = S.msil;
      // to a Storage: banked
      S.beams = S.beams.filter(b => b.f !== g.id); const st = free(3); p0.grid[st] = { t: 'store', l: 1, dis: 0 }; reindex(); S.beams.push({ f: g.id, t: p0.grid[st].id });
      for (let k = 0; k < 40; k++) tick(.1); const m2 = S.msil, rb2 = g.rb;
      // to a Trade Hub: sold
      S.beams = S.beams.filter(b => b.f !== g.id); const mk = free(3); p0.grid[mk] = { t: 'market', l: 1, dis: 0 }; reindex(); S.beams.push({ f: g.id, t: p0.grid[mk].id });
      g.rb = 5; const c0 = S._soldIn; window.__SC.v35.pulse(); pulse(); const sold = g.rb;
      return { rr, rn, ratio: rr / rn, held, m1, m2, rb2, sold, lab: p0.grid[lab].feed || 0 } }, D1);
    check('all', `Rare deposit: an Extractor mines it at a quarter of the usual rate (${mine.ratio.toFixed(2)})`, Math.abs(mine.ratio - .25) < .02, JSON.stringify(mine));
    check('all', 'Beamed to a building that can\'t take it, the rare mineral waits in the Extractor (none lost); a Storage banks it; a Trade Hub sells it', mine.held > .3 && mine.lab === 0 && mine.m2 > mine.m1 + mine.held - .5 && mine.sold < 5, JSON.stringify(mine));
    const sell = await E(() => { const c = S.cr; S.msil = 100; const m = [...S.pl[0].grid.entries()].find(([i, g]) => g && g.t === 'market'); return { got: window.__SC.v35.sellCrystal('msil', 50, 1), m: S.msil } });
    check('all', 'Selling Moonsilver from stock at a Trade Hub: 50 for 2,000 credits', sell.got === 2000 && sell.m === 50, JSON.stringify(sell));
    // ---- every planet boost ----
    const bo = await E(() => { const X = window.__SC.rare, res = {};
      const at = (pi, t) => { const p0 = S.pl[pi]; for (let i = 0; i < 1600; i++) { const [x, y] = tileXY(i); if (x < p0.size && y < p0.size && !p0.grid[i] && !isVent(pi, i) && !isDepo(pi, x, y)) { p0.grid[i] = { t, l: 1, dis: 0 }; reindex(); return p0.grid[i] } } };
      const g = { sto: S.pl[0].grid.find(q => q && q.t === 'store'), ref: at(1, 'refin'), farm: at(2, 'farm'), oxy: at(2, 'oxy'), io: at(3, 'solar'), ti: at(4, 'solar'), hab: S.pl[5].grid[START], rel: at(6, 'relay'), ven: at(7, 'hab'), prox: null };
      // a Proxima b building on the night side (right half)
      { const p0 = S.pl[8], o = mapOff(p0.size); for (let i = 0; i < 1600 && !g.prox; i++) { const [x, y] = tileXY(i); if (x < p0.size && y < p0.size && !p0.grid[i] && !proxDay(i) && !isDepo(8, x, y)) { p0.grid[i] = { t: 'refin', l: 1, dis: 0 }; g.prox = p0.grid[i] } } reindex() }
      const read = () => { mineTick(.01, 1, 1); const c = calc(); return { sto: stCap(g.sto), ref: g.ref._pb || 1, farm: g.farm._xm, oxy: g.oxy._xm, io: g.io._xm, ti: g.ti._xm, cap: c.cap, rng: rangeOf(g.rel), plat: costOf('plat', 7).cr, ven: upkeepOf(g.ven, 7), prox: upkeepOf(g.prox, 8) } };
      S.pb = [0, 0, 0, 0, 0, 0, 0, 0, 0]; const a = read(); S.pb = [3, 3, 3, 3, 3, 3, 3, 3, 3]; const z = read(); S.pb = [0, 0, 0, 0, 0, 0, 0, 0, 0]; read();
      const hab5 = B.hab.cap * 1.2 * capBoost();
      return { a, z, r: { sto: z.sto / a.sto, ref: z.ref / a.ref, farm: z.farm / a.farm, oxy: z.oxy / a.oxy, io: z.io / a.io, ti: z.ti / a.ti * pmod(4, 'solar'), capAdd: (z.cap - a.cap) / hab5, rng: z.rng - a.rng, plat: z.plat / a.plat, ven: z.ven / a.ven, prox: z.prox / a.prox } } });
    const r = bo.r, near = (a, b) => Math.abs(a - b) < .011;
    check('all', 'Level 3 boosts, each on its own planet: Luna Storage +25%, Mars Refineries +15%, Europa farms/O2 +10%, Io energy +10%, Titan solar penalty 15% smaller, Gaia housing +8%, Ceres beam range +1, Venus Platforms 20% cheaper and corrosion 20% slower, Proxima night upkeep -15%',
      near(r.sto, 1.25) && near(r.ref, 1.15) && near(r.farm, 1.1) && near(r.oxy, 1.1) && near(r.io, 1.1) && near(r.ti, 1 - .7 * .85) && near(r.capAdd, .08) && near(r.rng, 1) && Math.abs(r.plat - .8) < .03 && near(r.ven, .9) && near(r.prox, .85), JSON.stringify(r));
    const io = await E(() => { S.pb[3] = 3; let n = 0; const orig = Math.random; for (let k = 0; k < 400; k++) { Math.random = () => (k % 100) / 100; if (dzPlan('erupt') === null) n++ } Math.random = orig; S.pb[3] = 0; return n });
    check('all', 'Io level 3: eruptions 30% rarer', io >= 100, io);
    // ---- Gate and megaprojects ----
    const gm = await E(() => ({ g: GATE_STAGES.map(s => Object.keys(s.pay).filter(k => window.__SC.rare.RARE.includes(k)).join('')), m: Object.fromEntries(Object.entries(MEGAS).map(([t, d]) => [t, d.stages.map(s => Object.entries(s.pay).filter(([k]) => window.__SC.rare.RARE.includes(k)).map(e => e.join(':')).join(''))])) }));
    check('all', 'Warp Gate stages 3-5 take Abyss Pearl, Lava Glass, Moonsilver; each megaproject\'s stages 3-5 take its planet\'s rare mineral', gm.g.join('|') === '||pearl|lglass|msil' && gm.m.elev.join('|') === '||msil:20|msil:35|msil:60' && gm.m.swarm[3] === 'topaz:35' && gm.m.starl[3] === 'opal:35' && gm.m.beacon[4] === 'opal:60', JSON.stringify(gm));
    const gp = await E(() => { S.gate = { stage: 2, on: true, got: { ice: 100 } }; const before = JSON.stringify(S.gate), cr = S.cr; for (let k = 0; k < 10; k++) tick(.1); const ok = JSON.stringify(S.gate) === before || S.gate.on; S.pearl = 0; const can = canPay(GATE_STAGES[2].pay); S.pearl = 30; S.cryo = 500; S.cr = 1e6; const can2 = canPay(GATE_STAGES[2].pay); S.gate = null; return { ok, can, can2 } });
    check('all', 'A Gate stage already started is not touched; starting stage 3 now needs 30 Abyss Pearl', gp.ok && !gp.can && gp.can2, JSON.stringify(gp));
    // ---- saved ----
    const sv = await E(() => { save(); const j = upgradeSave(JSON.parse(localStorage.getItem('starcolony_save'))); return { m: j.msil, pb: j.pb.length, f: Object.keys(j.pl[0].finds).length, rd: typeof j.pl[0].rdep } });
    check('all', 'Saved: rare stocks, boosts, finds and rare deposits', sv.m >= 1 && sv.pb === 9 && sv.f >= 4 && sv.rd === 'object', JSON.stringify(sv));
    const old = await E(() => { const j = JSON.parse(localStorage.getItem('starcolony_save')); for (const k of window.__SC.rare.RARE) delete j[k]; delete j.pb; for (const q of j.pl) { delete q.finds; delete q.rdep } const u = upgradeSave(j); return { m: u.msil, pb: u.pb.join(''), f: typeof u.pl[3].finds } });
    check('all', 'An older save without these fields loads with safe defaults', old.m === 0 && old.pb === '000000000' && old.f === 'object', JSON.stringify(old));
    await ctx.close();
    // ---- per ring: finds, and how long the test player takes to clear the mist and collect everything ----
    const { ctx: c2, p: p2 } = await open(b, url, 'pc');
    await startWith(p2, SETUP);
    const rows = await p2.evaluate(() => { const X = window.__SC.explore, w = window.__SC.world, Rr = window.__SC.rare, out = [];
      for (const pi of [0, 3, 7]) { S.cur = pi; renderAll(); X.enterExplore(); arrive = null; const A = X.AST; A.state = 'stand';
        let [x, y] = X.landSpot(pi); A.x = x; A.y = y; w.clearMist(pi, x, y, 2);
        const step = (nx, ny) => { const d = Math.hypot(nx - x, ny - y); x = nx; y = ny; A.x = x; A.y = y; A.path = []; w.clearMist(pi, x, y, 2); Rr.findTick(0); return d / X.AST_SPEED };
        for (let r = 1; r <= 4; r++) { let tc = 0, tg = 0; const F = Rr.finds(pi).L.filter(f => f.r === r), st = Rr.PF(pi);
          const fog = () => { const L = []; for (let ay = 0; ay < 40; ay++) for (let ax = 0; ax < 40; ax++) if (w.ringOf(ax, ay) === r && w.fogged(pi, ax, ay) && X.walkable(pi, ax, ay)) L.push([ax, ay]); return L };
          // 1: clear the mist (walk to the nearest misty tile, again and again)
          for (let g = 0; g < 500; g++) { const L = fog(); if (!L.length) break; L.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y)); const P2 = X.pathTo(pi, x, y, ...L[0]); if (!P2) break; for (const [nx, ny] of P2) tc += step(nx, ny) }
          const auto = F.filter(f => f.k === 'd' ? st[f.i] >= 1 : st[f.i] === 2).length;
          // 2: collect what is left: every crystal, every wreck (searching takes a moment), hidden ones too
          for (let g = 0; g < 60; g++) { const L = F.filter(f => f.k !== 'd' && st[f.i] !== 2); if (!L.length) break; L.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); const f = L[0];
            const P2 = X.pathTo(pi, x, y, f.x, f.y); if (!P2) break; for (const [nx, ny] of P2) tg += step(nx, ny); if (f.k === 'w') { A._wreck = f.i; Rr.findTick(0); tg += .5 } else Rr.findTick(0) }
          const got = F.filter(f => f.k === 'd' ? st[f.i] >= 1 : st[f.i] === 2).length;
          out.push({ pl: PLANETS[pi].n, ring: r, d: F.filter(f => f.k === 'd').length, w: F.filter(f => f.k === 'w').length, s: F.filter(f => f.k === 's').length, hid: F.filter(f => f.hid).length, onWay: auto, clear: Math.round(tc), collect: Math.round(tg), total: Math.round(tc + tg), got, of: F.length, rare: Math.round(F.reduce((a, f) => a + (f.k === 's' ? Rr.STRAY_AMT[r - 1] : f.k === 'w' ? Rr.WRECK[r - 1].r : 0), 0)) }) }
        X.exitExplore(true) }
      return out });
    for (const r of rows) console.log(`  ${r.pl.padEnd(6)} ring ${r.ring}: ${r.d} deposits, ${r.w} wrecks, ${r.s} crystals (${r.hid} hidden) · ${r.onWay}/${r.of} found while clearing · clear ${r.clear} s + collect the rest ${r.collect} s = ${r.total} s · ${r.rare} rare from crystals and wrecks`);
    check('all', 'The test player clears and collects every ring on Luna, Io and Venus (times printed above)', rows.length === 12 && rows.every(r => r.got === r.of), JSON.stringify(rows.filter(r => r.got !== r.of)));
    await c2.close();
  } else await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
