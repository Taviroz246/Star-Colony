// Stage 6b part 1: the 40x40 open map (grid 40 wide, save migration + backup, mist and rings, opening a world, performance).
// Usage: DEVS=phone,pc,hd,short node s20map.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// a colony saved by the 20-wide version: Luna 12x12, Io 10x10, Venus 12x12 with Platforms, beams, a used deposit.
// Built in the page with today's code, then written in the old format (grid 20 wide, deposit keys on the 20-wide world).
const OLD = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 5000, stage: 4, cr: 12345, mi: 999, music: false, sfx: false, nextEv: 1e9, vNext: 1e9, pop: 40 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.chap = 3; s.chs = [{ t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }];
  s.pl[0].size = 12; s.pl[3].col = true; s.pl[3].size = 10; s.pl[3].scan = 'hot'; s.pl[7].col = true; s.pl[7].size = 12;
  S = s; const put = (pi, x, y, t, e = {}) => { s.pl[pi].grid[y * MW + x] = Object.assign({ t, l: 2, dis: 0 }, e) };
  const L = [];
  for (const [pi, x, y, t] of [[0, 2, 2, 'hab'], [0, 3, 2, 'solar'], [0, 9, 10, 'lab'], [0, 11, 11, 'farm'], [0, 0, 0, 'reactor'], [3, 2, 2, 'hab'], [3, 5, 6, 'solar'], [7, 2, 2, 'hab']]) if (!isVent(pi, y * MW + x) || t === 'hab') put(pi, x, y, t);
  // a mining chain on Luna: Extractor on a deposit, Storage next to it
  const lk0 = [...DEPOS[0]].map(k => k.split(',').map(Number)).map(([ax, ay]) => [ax - mapOff(12), ay - mapOff(12)]).find(([x, y]) => x >= 0 && y >= 0 && x < 12 && y < 11 && !s.pl[0].grid[y * MW + x] && !s.pl[0].grid[(y + 1) * MW + x]);
  put(0, lk0[0], lk0[1], 'ext', { buf: 5 }); put(0, lk0[0], lk0[1] + 1, 'store', { st: 40 });
  const dk = depKey(0, lk0[0], lk0[1]); s.pl[0].dep[dk] = 123.5;
  s.pl[7].plat[3 * MW + 4] = 1; s.pl[7].plat[2 * MW + 2] = 1;
  reindex(); const id = (pi, x, y) => s.pl[pi].grid[y * MW + x].id;
  s.beams.push({ f: id(0, lk0[0], lk0[1]), t: id(0, lk0[0], lk0[1] + 1) });
  s.pl.forEach((p, pi) => p.grid.forEach((g, i) => { if (g) { const [x, y] = tileXY(i); L.push([pi, x, y, g.t, g.id].join(':')) } }));
  const j = JSON.parse(JSON.stringify(saveData())); j.v = 2;
  for (const p of j.pl) { const g = new Array(400).fill(null); p.grid.forEach((b, i) => { if (b) { const x = i % MW, y = Math.floor(i / MW); g[y * 20 + x] = b } }); p.grid = g;
    if (p.plat) { const o = {}; for (const k in p.plat) { const i = +k; o[Math.floor(i / MW) * 20 + i % MW] = 1 } p.plat = o }
    if (p.dep) { const o = {}; for (const k in p.dep) { const [x, y] = k.split(',').map(Number); o[(x - 10) + ',' + (y - 10)] = p.dep[k] } p.dep = o } }
  return { json: JSON.stringify(j), L: L.sort().join('|'), dk, plat: Object.keys(s.pl[7].plat).sort().join() } };
// the deposits and Io's vents exactly as the 20-wide version made them (moved 10 tiles to the new centre)
const OLDWORLD = () => { const r = {}; const sh = 10;
  r.dep = PLANETS.map((_, pi) => { let L; if (pi === 8) { const o = 7; L = new Set([(o + 4) + ',' + (o + 3)]); for (let k = 0; L.size < 7 && k < 300; k++) { const x = 10 + Math.floor(h01(pi * 911 + k * 37) * 10), y = Math.floor(h01(pi * 577 + k * 53) * 20); L.add(Math.min(19, x) + ',' + y) } }
    else { const old = new Set(); for (let k = 0; old.size < 6 && k < 80; k++) { const x = Math.floor(h01(pi * 313 + k * 17) * 26) - 3, y = Math.floor(h01(pi * 733 + k * 29) * 26) - 3; if (x >= 1 && x <= 4 && y >= 1 && y <= 4) continue; old.add(x + ',' + y) }
      const o = 7, cl = v => Math.max(0, Math.min(19, v)); L = new Set(); let inS = false; for (const t of old) { const [x, y] = t.split(',').map(Number).map(cl); if (x >= o && x < o + 6 && y >= o && y < o + 6) inS = true; L.add(x + ',' + y) } if (!inS) L.add((4 + o) + ',' + (4 + o)) }
    const want = [...L].map(k => k.split(',').map(Number)).map(([x, y]) => (x + sh) + ',' + (y + sh)).sort().join(' '), have = [...DEPOS[pi]].sort().join(' '); return want === have });
  const vb = []; for (let y = 0; y < 20; y++)for (let x = 0; x < 20; x++) { const i = y * 20 + x; const old = i !== 42 && h01(3 * 7777 + i) < .1; if (old !== (y * MW + x !== START && h01(3 * 7777 + lk(y * MW + x)) < .1)) vb.push(x + ',' + y) }
  r.vents = vb.length; return r };
const SETUP = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 2, cr: 1e6, mi: 1e5, music: false, sfx: false, nextEv: 1e9, vNext: 1e9, pop: 30 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.pl[0].size = 12; s.pl[0].grid[START] = { t: 'hab', l: 1, dis: 0 }; s.pl[0].grid[START + 1] = { t: 'solar', l: 1, dis: 0 };
  s.pl[8].col = true; s.pl[8].size = 12; s.pl[8].grid[START] = { t: 'hab', l: 1, dis: 0 }; window.__SC.S = s };
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  if (!once) { once = true;
    const w = await E(OLDWORLD);
    check('all', 'Every planet\'s crystal deposits are exactly where the 20-wide version had them', w.dep.every(x => x), JSON.stringify(w.dep));
    check('all', 'Io\'s lava vents are exactly where they were', w.vents === 0, w.vents);
    const g = await E(() => ({ mw: MW, len: newState().pl[0].grid.length, v: SAVE_V }));
    check('all', 'The grid is 40 wide (1600 tiles); save format 3', g.mw === 40 && g.len === 1600 && g.v === 3, JSON.stringify(g));
    // ---- an old save moves to the 40-wide grid, with a backup ----
    const o = await E(OLD);
    // the page saves as it unloads, so the old save is put in place by a script that runs before the game loads
    await p.addInitScript(j => { if (sessionStorage.getItem('old20')) return; sessionStorage.setItem('old20', '1'); localStorage.clear(); localStorage.setItem('starcolony_save', j) }, o.json);
    await p.reload(); await p.waitForTimeout(500);
    const m = await E(() => { const L = []; S.pl.forEach((p, pi) => p.grid.forEach((g, i) => { if (g) { const [x, y] = tileXY(i); L.push([pi, x, y, g.t, g.id].join(':')) } }));
      const st = S.pl[0].grid.find(g => g && g.t === 'store'); return { v: S.v, L: L.sort().join('|'), beams: S.beams.length, beamOk: S.beams.every(b => IX[b.f] || (reindex(), IX[b.f])), bak: localStorage.getItem('starcolony_save_v2map'), cr: S.cr, plat: Object.keys(S.pl[7].plat).sort().join(), dep: JSON.stringify(S.pl[0].dep), len: S.pl.map(p => p.grid.length).join() } });
    check('all', 'Old save: every building keeps its planet, tile (x, y), type and id', m.L === o.L && m.v === 3 && /^(1600,){8}1600$/.test(m.len), m.L === o.L ? '' : m.L.slice(0, 200) + ' vs ' + o.L.slice(0, 200));
    check('all', 'Old save: beams, Venus Platforms and a half-mined deposit carry over', m.beams === 1 && m.beamOk && m.plat === o.plat && JSON.parse(m.dep)[o.dk] === 123.5, JSON.stringify({ beams: m.beams, plat: m.plat, dep: m.dep, dk: o.dk }));
    check('all', 'Before it moved, a copy of the old save was kept (the backup is the save as it was)', m.bak === o.json, (m.bak || '').length + ' vs ' + o.json.length);
    await E(() => { window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(1200);
    await E(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none'; S.cr = 777; save() });
    // ---- the Map backup page and the restore ----
    await E(() => { modalAt = -1e9; document.getElementById('bMenu').click() }); await p.waitForTimeout(300);
    const mb = await E(() => !!document.getElementById('mMapBak'));
    check('all', 'Menu has "Map backup" when a backup exists', mb);
    await E(() => { modalAt = -1e9; document.getElementById('mMapBak').click() }); await p.waitForTimeout(300);
    const pg = await E(() => document.getElementById('mbox').textContent);
    check('all', 'The Map backup page explains it and offers Restore and Download', /grew to 40×40/.test(pg) && /Restore the backup/.test(pg) && /Download it/.test(pg), pg.slice(0, 160));
    await p.screenshot({ path: `${out}/map-backup.png` });
    await E(() => { modalAt = -1e9; document.getElementById('bkRestore').click() });
    const t1 = await E(() => document.getElementById('bkRestore').textContent);
    check('all', 'Restore asks for a second tap', /Tap again/.test(t1), t1);
    await Promise.all([p.waitForNavigation(), E(() => { modalAt = -1e9; document.getElementById('bkRestore').click() })]); await p.waitForTimeout(600);
    const rs = await E(() => { const L = []; S.pl.forEach((p, pi) => p.grid.forEach((g, i) => { if (g) { const [x, y] = tileXY(i); L.push([pi, x, y, g.t, g.id].join(':')) } })); return { cr: S.cr, v: S.v, L: L.sort().join('|'), bak: !!localStorage.getItem('starcolony_save_v2map') } });
    check('all', 'Restoring brings the old colony back (credits as before, 12,345, not the 777 played since), moved again, buildings in place; the backup stays', rs.cr === 12345 && rs.v === 3 && rs.L === o.L && rs.bak, JSON.stringify({ cr: rs.cr, v: rs.v, same: rs.L === o.L, bak: rs.bak }));
    const fresh = await E(() => { const j = JSON.parse(JSON.stringify(saveData())); j.v = 3; delete j.pl[0].fog; delete j.pl[0].core; const s = upgradeSave(j); return { n: s.pl[0].grid.length, fog: s.pl[0].fog, core: s.pl[0].core } });
    check('all', 'A format-3 save without the new fields loads (no fog, no core: nothing explored yet)', fresh.n === 1600 && fresh.fog === undefined && fresh.core === undefined, JSON.stringify(fresh));
  }
  await E(() => localStorage.clear());
  await startWith(p, SETUP);
  // ---- the mist and the rings around the colony ----
  const W = window => 0;
  const mi = await E(() => { S.stage = 1; const w = window.__SC.world, A = (x, y) => { const [ax, ay] = w.absXY(0, x, y); return w.mistAt(0, ax, ay) }; const r = { in: A(3, 3), core: A(-2, 3), r1: A(-5, 3), out: A(-20, 3), ring: w.ringOf(...w.absXY(0, -5, 3)), rings: w.ringsOpen() };
    S.stage = 2; r.r1b = A(-5, 3); r.r2 = A(-12, 3); r.rings3 = w.ringsOpen(); S.stage = 2; return r });
  check(dev, 'Mist: none on the map; light where Expand will reach (the 20×20 centre); thick on a locked ring; lighter once its stage is reached; nothing past the 40×40 world',
    mi.in === 0 && mi.core > 0 && mi.core < .5 && mi.r1 > .8 && mi.ring === 1 && mi.out === -1 && mi.r1b > .5 && mi.r1b < .7 && mi.r2 > .8 && mi.rings === 0 && mi.rings3 === 1, JSON.stringify(mi));
  await E(() => { paused = true; S.cur = 0; view.ready = false; renderAll(); view.z = zoomSteps()[0]; clampView() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/map-${dev}-luna.png` });
  // ---- opening Luna's world: the grid grows to 40x40, the paid map stays the core ----
  const ow = await E(() => { const w = window.__SC.world, p = S.pl[0], hab = p.grid.findIndex(g => g && g.t === 'hab'), [hx, hy] = tileXY(hab), a0 = w.absXY(0, hx, hy), id = p.grid[hab].id;
    w.openWorld(0); const h2 = p.grid.findIndex(g => g && g.t === 'hab'), [x2, y2] = tileXY(h2); return { size: p.size, core: p.core, same: JSON.stringify(w.absXY(0, x2, y2)) === JSON.stringify(a0), id: p.grid[h2].id === id, again: w.openWorld(0) } });
  check(dev, 'Opening a world: the grid becomes 40×40, the paid map (12) is its core, buildings stay at the same world spot; only once', ow.size === 40 && ow.core === 12 && ow.same && ow.id && !ow.again, JSON.stringify(ow));
  const T = (x, y) => y * 40 + x;   // world tiles once opened (local = absolute)
  const bl = await E(([a, b2, c]) => { S.stage = 1; const w = window.__SC.world, r = { core: w.isOpen(0, a), unpaid: w.isOpen(0, b2), ring: w.isOpen(0, c), why: [w.shutWhy(0, b2), w.shutWhy(0, c)] };
    const try1 = t => { sel = 'solar'; const n0 = S.pl[0].grid.filter(Boolean).length; window.__SC.tileClick(t); sel = null; return S.pl[0].grid.filter(Boolean).length > n0 };
    r.placeUnpaid = try1(b2); r.placeRing = try1(c); S.stage = 2; r.clr = w.clearMist(0, ...w.absXY(0, ...tileXY(c)), 2); r.ringNow = w.isOpen(0, c); r.placeRing2 = try1(c); r.clrLocked = w.clearMist(0, 1, 1, 2); S.stage = 2; return r },
    [T(20, 20), T(27, 20), T(8, 20)]);
  check(dev, 'Building: open in the core; refused where Expand hasn\'t reached ("Expand the map") and in a locked ring ("reach Settlement")', bl.core && !bl.unpaid && !bl.ring && !bl.placeUnpaid && !bl.placeRing && /Expand/.test(bl.why[0]) && /Settlement/.test(bl.why[1]), JSON.stringify(bl));
  check(dev, 'Clearing the mist in an unlocked ring opens it for building; a locked ring can\'t be cleared', bl.clr > 5 && bl.ringNow && bl.placeRing2 && bl.clrLocked === 0, JSON.stringify(bl));
  const ex = await E(t => { const w = window.__SC.world, p = S.pl[0]; S.cr = 1e6; S.stage = 4; modalAt = -1e9; document.getElementById('bExp').click(); modalAt = -1e9; const y = document.getElementById('xY'); if (y) y.click(); S.stage = 2; return { core: p.core, size: p.size, open: w.isOpen(0, t) } }, T(26, 20));
  check(dev, 'Expand after opening grows the core (12 → 14) and keeps the grid at 40', ex.core === 14 && ex.size === 40 && ex.open, JSON.stringify(ex));
  const lay = await E(([a, c]) => { const p = S.pl[0]; layoutMode = true; lsel.clear(); const h = p.grid.findIndex(g => g && g.t === 'solar'); lsel.add(h); layoutTap(c); const moved = !p.grid[h]; exitLayout(true); return moved }, [0, T(4, 4)]);
  check(dev, 'Layout mode can\'t move buildings into the mist', lay === false, lay);
  const big = await E(t => bigSpaceWhy('elev', 0, t), T(25, 25));
  check(dev, 'Megaprojects can\'t be placed in the mist', /Expand/.test(big), big);
  const sv = await E(() => { save(); const j = JSON.parse(localStorage.getItem('starcolony_save')); const s = upgradeSave(j); const w = window.__SC.world; return { core: s.pl[0].core, fog: (s.pl[0].fog || '').length, same: s.pl[0].fog === S.pl[0].fog } });
  check(dev, 'The cleared mist and the core are saved and load back', sv.core === 14 && sv.fog > 100 && sv.same, JSON.stringify(sv));
  await E(() => { closeModal(); view.ready = false; renderAll() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/map-${dev}-open.png` });
  const z = await E(() => ({ z: view.z, min: zoomSteps()[0] }));
  check(dev, 'An opened world starts on the colony (zoomed in), and can zoom out to the whole world', z.z >= z.min && (z.z > z.min || dev === 'phone'), JSON.stringify(z));
  // ---- Proxima b: day on the left half of the world, night on the right, also in the outer rings ----
  const px = await E(() => { const w = window.__SC.world; w.openWorld(8); const d = (ax, ay) => proxDay(ay * MW + ax); return { a: d(19, 20), b: d(20, 20), c: d(1, 3), e: d(38, 36), core: S.pl[8].core } });
  check(dev, 'Proxima b after opening: x 0–19 day, 20–39 night, including the outer rings', px.a && !px.b && px.c && !px.e && px.core === 12, JSON.stringify(px));
  await E(() => { S.cur = 8; view.ready = false; renderAll(); view.z = zoomSteps()[0]; clampView() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/map-${dev}-proxima.png` });
  await E(() => { S.pl[7].col = true; S.pl[7].size = 12; S.pl[7].grid[START] = { t: 'hab', l: 1, dis: 0 }; for (const i of around(7, START, 1)) S.pl[7].plat[i] = 1; S.cur = 7; view.ready = false; renderAll() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/map-${dev}-venus.png` });
  const px2 = await E(() => { S.stage = 3; const w = window.__SC.world; return w.clearMist(8, 32, 20, 2) });
  check(dev, 'Proxima b\'s outer ring clears like any other', px2 > 5, px2);
  // ---- performance: a full 40x40 Luna, every frame drawn at the widest zoom ----
  if (dev === 'phone' || dev === 'hd') {
    const pf = await E(() => { S.cur = 0; const p = S.pl[0], T2 = ['hab', 'solar', 'farm', 'lab', 'oxy']; let n = 0; for (let i = 0; i < 1600; i++) { if (p.grid[i] || isVent(0, i) || depOfTile(0, i)) continue; if ((i * 7) % 10 < 7) { p.grid[i] = { t: T2[i % 5], l: 1 + i % 3, dis: 0 }; n++ } }
      reindex(); S.stage = 6; for (let y = 0; y < 40; y += 3) for (let x = 0; x < 40; x += 3) window.__SC.world.clearMist(0, x, y, 2);
      view.ready = false; renderAll(); view.z = zoomSteps()[0]; clampView(); for (let k = 0; k < 5; k++) drawWorld();
      let t0 = performance.now(); for (let k = 0; k < 30; k++) drawWorld(); const draw = (performance.now() - t0) / 30;
      t0 = performance.now(); for (let k = 0; k < 30; k++) tick(.1); const tk = (performance.now() - t0) / 30; return { n, draw: +draw.toFixed(2), tick: +tk.toFixed(2) } });
    check(dev, 'Performance: about 1,000 buildings on a 40×40 map, whole map in view: a frame draws in under 16 ms, a tick in under 8 ms', pf.n > 800 && pf.draw < 16 && pf.tick < 8, JSON.stringify(pf));
    await p.waitForTimeout(300); await p.screenshot({ path: `${out}/map-${dev}-full.png` });
  }
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
