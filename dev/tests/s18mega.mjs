// Stage 6 part 3: megaprojects (Space Elevator, Dyson Swarm, Galactic Beacon, Starlight Array). Usage: DEVS=phone,pc,hd,short node s18mega.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// Galactic Hub, the Gate open; Luna, Venus and Proxima b colonized (12x12), rich; Luna has labs for research
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 3000; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.stage = 6; s.won = true; s.gate.stage = 5; s.pop = 60; s.rs = 0;
  s.cr = 2e7; s.mi = 5e6; s.circ = 5000; s.hull = 5000; s.cryo = 5000; s.chap = 4; s.chs = [{ t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }]; s.mis = 0;
  for (const pi of [0, 7, 8]) { const p = s.pl[pi]; p.col = true; p.size = 12; p.grid[START] = { t: 'hab', l: 1, dis: 0 } }
  s.pl[7].plat = {}; for (const i of around(7, START, 1)) s.pl[7].plat[i] = 1;
  const L = s.pl[0].grid; for (const [x, y, t] of [[1, 0, 'lab'], [2, 0, 'lab'], [3, 0, 'lab'], [4, 0, 'solar'], [5, 0, 'solar'], [6, 0, 'solar'], [7, 0, 'solar'], [8, 0, 'hab'], [9, 0, 'hab'], [10, 0, 'hab']]) L[y * MW + x] = { t, l: 3, dis: 0 };
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
const modalText = () => document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '';
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  if (!once) { once = true;
    const d = await E(() => { const M = window.__SC.mega.MEGAS; return { ids: Object.keys(M).join(), stages: Object.values(M).every(m => m.stages.length === 5 && m.stages.every(s => s.pay.cr > 0 && Object.keys(s.need).length)),
      b: Object.keys(M).map(t => t + ':' + B[t].st + ':' + B[t].pl + ':' + (B[t].wonder ? 'w' : '')).join(' '), dyson: B.dyson.pl, oldMenu: MEGA.length, dysonGoal: GOALS.some(m => m[0] === 'Build the Dyson Ring') } });
    check('all', 'Data: 4 megaprojects, 5 stages each (pay from stock, need by beam); Elevator Luna/Interplanetary, Swarm Venus/Galactic Hub, Beacon and Array Proxima b; Dyson Ring retired; 3.1 funding list empty',
      d.ids === 'elev,swarm,beacon,starl' && d.stages && d.b === 'elev:5:luna:w swarm:6:venus:w beacon:6:proxima:w starl:6:proxima:w' && d.dyson === 'retired' && d.oldMenu === 0 && !d.dysonGoal, JSON.stringify(d));
    const g = await E(() => { const C = window.__SC.ch, [a, e] = C.chRange(4), n = GOALS.map(m => m[0]); return { len: GOALS.length, key: C.CHAPTERS[4].goals.includes('Space Elevator stage 1: Anchor'), inCh5: n.indexOf('Space Elevator stage 1: Anchor') > a && n.indexOf('Space Elevator stage 1: Anchor') < e, after: n.slice(e + 1).join(' | ') } });
    check('all', 'Goals: Space Elevator stage 1 is a chapter 5 key goal; after the Gate: Proxima b, then the other megaprojects and "Complete a megaproject"', g.len === 72 && g.key && g.inCh5 && g.after === 'Colonize Proxima b | Dyson Swarm stage 1: Collector works | Galactic Beacon stage 1: Mast | Starlight Array stage 1: Lens | Complete a megaproject', JSON.stringify(g));
    const mg = await E(() => { const C = window.__SC.ch, O = C.GOAL_ORDER3, at = n => { const j = JSON.parse(JSON.stringify(saveData())); j.gv = 3; j.mis = typeof n === 'number' ? n : O.indexOf(n); return GOALS[upgradeSave(j).mis]?.[0] ?? 'end' };
      return { dy: at('Build the Dyson Ring'), up: at('Upgrade 15 buildings to level 3'), end: at(O.length), gv: (() => { const j = JSON.parse(JSON.stringify(saveData())); j.gv = 3; return upgradeSave(j).gv })() } });
    check('all', 'Saves from part 2 (goal list 3) keep their place: the dropped Dyson Ring goal moves on to the next goal; a finished list continues with the megaprojects', mg.dy === 'Warp Gate stage 2: Frame' && mg.up === 'Upgrade 15 buildings to level 3' && mg.end === 'Dyson Swarm stage 1: Collector works' && mg.gv === 5, JSON.stringify(mg));
    const gr = await E(() => { const M = window.__SC.mega, px = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let k = 3; k < d.length; k += 4)if (d[k]) n++; return n };
      return Object.keys(M.MEGAS).map(t => [0, 1, 2, 3, 4, 5].map(k => px(M.megaCanvas(t, k, false)))) });
    check('all', 'Each megaproject grows on the map with every stage (more pixels each stage), all 96 px wide', gr.every(L => L.every((v, k) => !k || v > L[k - 1])), JSON.stringify(gr));
    const old = await E(() => { const j = JSON.parse(JSON.stringify(saveData())); delete j.mp; const r = upgradeSave(j); return JSON.stringify(r.mp.elev) + Object.keys(r.mp).join() });
    check('all', 'Older save: gains empty megaprojects', old === '{"stage":0,"on":false,"got":{}}elev,swarm,beacon,starl', old);
  }
  await startWith(p, SETUP);
  await E(() => { paused = true; closeModal(); S.cur = 0; renderAll() }); await p.waitForTimeout(300);
  const bar = await E(() => ({ elev: !!document.querySelector('.bb[data-t="elev"]'), dyson: !!document.querySelector('.bb[data-t="dyson"]'), swarm: !!document.querySelector('.bb[data-t="swarm"]') }));
  check(dev, 'Luna build bar: Space Elevator yes; no Dyson Ring; the Swarm only on Venus', bar.elev && !bar.dyson && !bar.swarm, JSON.stringify(bar));
  // ---- the Space Elevator on Luna ----
  await E(() => { S.tut.mega = 0 });
  const pl = await E(() => { const p0 = S.pl[0]; sel = 'elev'; window.__SC.tileClick(1 * MW + 10); const edge = count('elev') === 0; let a = -1;
    for (let y = 3; y < 11 && a < 0; y++)for (let x = 0; x + 2 < 12; x++) { const i = y * MW + x; if (!bigSpaceWhy('elev', 0, i)) { a = i; break } }
    const c0 = S.cr; window.__SC.tileClick(a); sel = null; return { edge, a, placed: p0.grid[a] && p0.grid[a].t === 'elev', paid: c0 - S.cr, foot: bigFoot('elev', a).filter(j => j !== a).every(j => bigReserved(0, j) === a) } });
  check(dev, 'Placing the Space Elevator: refused where 3×3 doesn\'t fit; placed on a free 3×3 space (20,000 credits); its other 8 tiles belong to it', pl.edge && pl.placed && pl.paid === 20000 && pl.foot, JSON.stringify(pl));
  await p.waitForTimeout(3500);
  const tu = await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id);
  check(dev, 'The megaproject guide appears right after placing it', tu === 'mega', tu);
  await E(a => { const e = window.__SC.mega.megaAt('elev'), [x, y] = tileXY(e.i); view.cx = x * TS + 48; view.cy = TOP + y * TS - 40; clampView() }, pl.a); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/m-${dev}-guide.png` });
  await E(() => tutClose(true)); await p.waitForTimeout(200);
  const lay = await E(a => { layoutMode = true; lsel.clear(); layoutTap(a); const s1 = lsel.size; const h = S.pl[0].grid.findIndex(g => g && g.t === 'hab'); lsel.add(h); layoutTap(a - MW + 1); const ok = S.pl[0].grid[h] && S.pl[0].grid[h].t === 'hab'; exitLayout(true); return { s1, ok } }, pl.a);
  check(dev, 'Layout mode: the Elevator can\'t be moved and nothing moves onto it', lay.s1 === 0 && lay.ok, JSON.stringify(lay));
  await E(a => { window.__SC.tileClick(a - 2 * MW + 2) }, pl.a); await p.waitForTimeout(500);
  const w1 = await E(modalText);
  check(dev, 'Tapping any of its tiles opens its window: 5 stages, the bonus, stage 1 Anchor with cost and crystals', /Space Elevator/.test(w1) && /Megaproject · Stage 1 of 5/.test(w1) && /Anchor/.test(w1) && /Orbital port/.test(w1) && /\+3% housing/.test(w1) && /Lunar Quartz/.test(w1) && /Start stage 1/.test(w1), w1.slice(0, 140));
  await p.screenshot({ path: `${out}/m-${dev}-window.png` });
  const st1 = await E(() => { modalAt = -1e9; const c0 = S.cr, h0 = S.hull; document.getElementById('mStart').click(); return { cr: c0 - S.cr, hull: h0 - S.hull, on: S.mp.elev.on, t: document.getElementById('mbox').textContent } });
  check(dev, 'Start stage 1: pays 50,000 credits and 60 Hull Plates; supply lines show', st1.cr === 50000 && st1.hull === 60 && st1.on && /0 \/ 600/.test(st1.t) && /Storage on Luna/.test(st1.t), JSON.stringify({ ...st1, t: st1.t.slice(0, 60) }));
  await E(() => closeModal());
  const bm = await E(a => { const p0 = S.pl[0]; let si = -1; for (const d of [-1, 3, -MW - 1, MW, MW + 1, MW + 3]) { const j = a + d; if (j >= 0 && !p0.grid[j] && bigReserved(0, j) === null && !depKey(0, ...tileXY(j))) { si = j; break } }
    p0.grid[si] = { t: 'store', l: 3, dis: 0, st: 300 }; reindex(); S.beams.push({ f: p0.grid[si].id, t: p0.grid[a].id }); S.lq = 300; lunaSync(); for (let k = 0; k < 6; k++) pulse(); return { got: Math.round(S.mp.elev.got.lq || 0), si } }, pl.a);
  check(dev, 'A Storage beams Lunar Quartz into it', bm.got > 0, JSON.stringify(bm));
  await E(() => { S.cur = 0; renderAll() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/m-${dev}-beam.png` });
  const done1 = await E(() => { const ship0 = shipCost(PLANETS[3]).cr, cap0 = capBoost(); S.mp.elev.got.lq = 600; window.__SC.mega.megaCheck('elev'); checkProgress();
    return { stage: S.mp.elev.stage, cap: capBoost() - cap0, ship: shipCost(PLANETS[3]).cr / ship0, goal: GOALS.find(m => m[0] === 'Space Elevator stage 1: Anchor')[1]() } });
  check(dev, 'Stage 1 done: housing +3%, colony ships 5% cheaper, goal done', done1.stage === 1 && Math.abs(done1.cap - .03) < 1e-9 && Math.abs(done1.ship - .95) < .01 && done1.goal, JSON.stringify(done1));
  // finish it: the celebration
  await p.waitForTimeout(500);
  await E(() => { const m = S.mp.elev; m.stage = 4; m.on = true; m.got = { he: 800, bio: 400 }; window.__SC.mega.megaCheck('elev') }); await p.waitForTimeout(1200);
  const cel = await E(() => { const c = document.getElementById('celeb'); return { c: !!c, sub: c && c.querySelector('.csub').textContent, cards: c && c.querySelector('.ccards').textContent, g: GOALS.find(m => m[0] === 'Complete a megaproject')[1]() } });
  check(dev, 'Stage 5 done: "Megaproject complete" celebration with its bonus; "Complete a megaproject" done', cel.c && /Megaproject complete/.test(cel.sub) && /\+15% housing/.test(cel.cards) && cel.g, JSON.stringify(cel));
  await p.screenshot({ path: `${out}/m-${dev}-complete.png` });
  await p.waitForTimeout(800); await E(() => { if (celeb) celebClose() }); await p.waitForTimeout(300);
  await E(() => { const e = window.__SC.mega.megaAt('elev'), [x, y] = tileXY(e.i); view.cx = x * TS + 48; view.cy = TOP + y * TS - 50; clampView() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/m-${dev}-elevator.png` });
  // ---- the Dyson Swarm on Venus: needs Platforms under all 9 tiles ----
  const sw = await E(() => { S.cur = 7; renderAll(); closeModal(); const p7 = S.pl[7], a = 8 * MW + 2; sel = 'swarm'; const t0 = document.getElementById('toast').textContent; window.__SC.tileClick(a); const refused = count('swarm') === 0, msg = bigSpaceWhy('swarm', 7, a);
    for (const j of bigFoot('swarm', a)) p7.plat[j] = 1; window.__SC.tileClick(a); sel = null; const en0 = calc().enP; S.mp.swarm.stage = 2; const en2 = calc().enP; S.mp.swarm.stage = 0;
    return { refused, msg, placed: p7.grid[a] && p7.grid[a].t === 'swarm', ratio: en2 / en0, bar: !!document.querySelector('.bb[data-t="swarm"]') } });
  check(dev, 'Dyson Swarm: in the Venus build bar; refused until Platforms cover all 9 tiles, then placed; each stage +5% energy', sw.bar && sw.refused && /Platforms/.test(sw.msg) && sw.placed && Math.abs(sw.ratio - 1.1) < 1e-6, JSON.stringify(sw));
  const so = await E(() => { const p7 = S.pl[7], a = 8 * MW + 2, m = S.mp.swarm; m.stage = 1; m.on = true; m.got = {}; let oi = -1;
    for (const j of [a + 3, a + 4, a - 3 * MW, a - 3 * MW + 1, a + MW]) if (j >= 0 && !p7.grid[j] && bigReserved(7, j) === null) { oi = j; break }
    p7.plat[oi] = 1; p7.grid[oi] = { t: 'orb', l: 3, dis: 0, in: { lq: 50, he: 50 } }; reindex(); const ok = beamOk(IX[p7.grid[oi].id], IX[p7.grid[a].id], true); S.beams.push({ f: p7.grid[oi].id, t: p7.grid[a].id }); reindex();
    for (let k = 0; k < 4; k++) orbPulse(); return { ok, lq: Math.round(m.got.lq || 0), he: m.got.he || 0, heLeft: p7.grid[oi].in.he } });
  check(dev, 'An Orbital Relay on Venus beams Lunar Quartz into the Swarm (stage 2 needs it), not Helium-3', so.ok === true && so.lq > 0 && so.he === 0 && so.heLeft === 50, JSON.stringify(so));
  await E(() => { S.mp.swarm.stage = 5; S.mp.swarm.on = false; window.__SC.mega.megaSprite('swarm'); const e = window.__SC.mega.megaAt('swarm'), [x, y] = tileXY(e.i); view.cx = x * TS + 48; view.cy = TOP + y * TS - 20; clampView() }); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/m-${dev}-swarm.png` });
  // ---- Proxima b: the Beacon and the Array ----
  const px = await E(() => { S.cur = 8; renderAll(); closeModal(); const p8 = S.pl[8]; const spots = []; for (let y = 2; y < 12 && spots.length < 2; y++)for (let x = 0; x + 2 < 12 && spots.length < 2; x += 1) { const i = y * MW + x; if (!bigSpaceWhy('beacon', 8, i) && !spots.some(s => Math.abs(s % MW - x) < 3 && Math.abs(Math.floor(s / MW) - y) < 3)) spots.push(i) }
    sel = 'beacon'; window.__SC.tileClick(spots[0]); sel = 'starl'; window.__SC.tileClick(spots[1]); sel = null;
    const h0 = hapBoost(); S.mp.beacon.stage = 3; const h3 = hapBoost(); S.mp.beacon.stage = 5; S.mp.starl.stage = 5; for (const t of ['beacon', 'starl']) window.__SC.mega.megaSprite(t);
    S.vis = { kind: 'astro', name: 'Test' }; S.rep = 0; visLeave(); const wait = S.vNext - S.t;
    return { b: count('beacon'), s: count('starl'), h0, h3, wait, spots } });
  check(dev, 'Proxima b: Beacon and Starlight Array placed; Beacon +2 happiness per stage; visitors come sooner', px.b === 1 && px.s === 1 && px.h0 === 0 && px.h3 === 6 && px.wait > 0 && px.wait < 300 * 1.5 * 1.2 * .61, JSON.stringify(px));
  const rs = await E(() => { const sv = S.mp.starl.stage; paused = true; S.mp.starl.stage = 0; tick(1); let r0 = S.rs; tick(1); const d0 = S.rs - r0; S.mp.starl.stage = 2; r0 = S.rs; tick(1); const d2 = S.rs - r0; S.mp.starl.stage = sv; return { d0, d2, ratio: d2 / d0 } });
  check(dev, 'Starlight Array: +5% research per stage', rs.d0 > 0 && Math.abs(rs.ratio - 1.1) < .03, JSON.stringify(rs));
  await E(() => { const e = window.__SC.mega.megaAt('beacon'), [x, y] = tileXY(e.i); view.cx = x * TS + 80; view.cy = TOP + y * TS - 20; clampView() }); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/m-${dev}-proxima.png` });
  // ---- Goals: Star Rank and the megaprojects, no funding buttons ----
  await E(() => { S.cur = 0; renderAll(); document.getElementById('bMis').click() }); await p.waitForTimeout(600);
  const gw = await E(() => ({ rows: [...document.querySelectorAll('#mbox [data-mgo]')].map(e => e.dataset.mgo).join(), fund: document.querySelectorAll('#mbox [data-mfund]').length, rank: /Star Rank/.test(document.getElementById('mbox').textContent), t: document.querySelector('#mbox [data-mgo="swarm"]').textContent }));
  check(dev, 'Goals: Star Rank plus the 4 megaprojects with progress; the old funding buttons are gone', gw.rows === 'elev,swarm,beacon,starl' && gw.fund === 0 && gw.rank && /Complete/.test(gw.t), JSON.stringify(gw));
  await p.screenshot({ path: `${out}/m-${dev}-goals.png` });
  await E(() => { modalAt = -1e9; document.querySelector('#mbox [data-mgo="swarm"]').click() }); await p.waitForTimeout(500);
  const go = await E(() => ({ cur: S.cur, t: document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent.slice(0, 40) : '' }));
  check(dev, 'Tapping a megaproject in Goals takes you to it and opens its window', go.cur === 7 && /Dyson Swarm/.test(go.t), JSON.stringify(go));
  await E(() => closeModal());
  const nan = await E(() => { paused = true; for (let k = 0; k < 5; k++) tick(1); return Object.keys(S).filter(k => typeof S[k] === 'number' && !isFinite(S[k])) });
  check(dev, 'No resource turns into NaN after play (Starlight Shards included)', nan.length === 0, nan.join());
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
