// Stage 6b part 2: Explore mode and the astronaut (arrival, walking by tap and keys, mist, rings, camera, sit/wake,
// Venus jet pack, Io vents, guides), how long each ring takes to clear, and 3.1 saves only archived.
// Usage: DEVS=phone,pc,hd,short node s21explore.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const TS = 32;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// Star City (ring 1 open), Luna 12x12 with a few buildings; Io and Venus colonized
const SETUP = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 3, cr: 1e6, mi: 1e5, music: false, sfx: false, nextEv: 1e9, vNext: 1e9, pop: 30 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.explore = 0; s.tut.mist = 0;
  for (const pi of [0, 3, 7]) { const p = s.pl[pi]; p.col = true; p.size = 12; p.grid[START] = { t: 'hab', l: 1, dis: 0 } }
  s.pl[7].plat = {}; for (const i of around(7, START, 1)) s.pl[7].plat[i] = 1;
  s.pl[0].grid[START + 1] = { t: 'solar', l: 1, dis: 0 }; s.pl[0].grid[START + 2] = { t: 'farm', l: 1, dis: 0 }; window.__SC.S = s };
const modalText = () => document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '';
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y) };
  const tapEl = async id => { const r = await E(id => { const q = document.getElementById(id).getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, id); await tap(r.x, r.y) };
  // a world tile's centre on screen (world tiles = local tiles once the world is open)
  const tapTile = async (ax, ay) => { const r = await E(([ax, ay]) => { const o = mapOff(P().size), q = tileRect((ay - o) * MW + ax - o); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, [ax, ay]); await tap(r.x, r.y) };
  const A = () => E(() => { const X = window.__SC.explore, a = X.AST; return a ? { x: a.x, y: a.y, st: a.state, path: a.path.length, ex: X.exploring } : null });
  await startWith(p, SETUP);
  await E(() => { S.cur = 0; renderAll() });
  await E(() => { window.__tl = []; const f = toast; toast = function (h) { window.__tl.push(String(h).slice(0, 40) + '@' + Math.round(performance.now())); return f(h) } });
  // ---- the button ----
  const bt = await E(() => { const L = [...document.querySelectorAll('#bottom .btn')].map(b => b.id), b = document.getElementById('bExpl'); return { L: L.join(), txt: b.textContent, fits: b.scrollWidth <= b.clientWidth + 1 } });
  check(dev, 'Bottom bar: an Explore button right after Layout; its label fits', /bLay,bExpl/.test(bt.L) && bt.txt === 'Explore' && bt.fits, JSON.stringify(bt));
  await p.screenshot({ path: `${out}/e-${dev}-bar.png` });
  // ---- first time: the world opens, a ship lands, the astronaut climbs out ----
  const t0 = await E(() => S.t);
  await tapEl('bExpl'); await p.waitForTimeout(900);
  const a1 = await E(() => { const X = window.__SC.explore; return { ex: X.exploring, body: document.body.classList.contains('exploring'), size: P().size, core: P().core, arr: !!X.arrive, st: X.AST && X.AST.state } });
  check(dev, 'Explore: the world grows to 40×40 (the colony is its core), a ship comes down, the astronaut is still inside', a1.ex && a1.body && a1.size === 40 && a1.core === 12 && a1.arr && a1.st === 'hidden', JSON.stringify(a1));
  await p.screenshot({ path: `${out}/e-${dev}-land.png` });
  await p.waitForTimeout(3300);
  const a2 = await E(() => { const X = window.__SC.explore, a = X.AST, w = window.__SC.world; return { arr: !!X.arrive, st: a.state, x: a.x, y: a.y, edge: a.y === (40 + 12) / 2 - 1, clear: !w.fogged(0, a.x, a.y + 2) && !w.fogged(0, a.x, a.y + 1) } });
  check(dev, 'It climbs out at the colony\'s bottom edge, the ship leaves, and the mist clears around it', !a2.arr && a2.st === 'stand' && a2.edge && a2.clear, JSON.stringify(a2));
  await p.waitForTimeout(1800);
  const tu = await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id);
  check(dev, 'The Explore guide appears after the arrival', tu === 'explore', tu);
  await p.screenshot({ path: `${out}/e-${dev}-guide.png` });
  await E(() => tutClose(true)); await p.waitForTimeout(200);
  // ---- no building while exploring; the colony keeps running ----
  const nb = await E(t0 => { const b = getComputedStyle(document.getElementById('build')); sel = null; const n0 = P().grid.filter(Boolean).length; sel = 'solar'; window.__SC.tileClick(19 * MW + 19); const n1 = P().grid.filter(Boolean).length; sel = null; return { pe: b.pointerEvents, built: n1 > n0, ran: S.t > t0 } }, t0);
  check(dev, 'While exploring the build bar rests and nothing gets built; the colony keeps running', nb.pe === 'none' && !nb.built && nb.ran, JSON.stringify(nb));
  // ---- tap to walk, quickly, clearing the mist (ring 1 is open at Star City) ----
  const s0 = await A();
  const tx = s0.x - 11, ty = s0.y + 1;         // ring 1, left of the colony (11 tiles away)
  // zoomed out so the far tile is on screen (the phone's map is narrow)
  await E(([tx, ty]) => { view.z = zoomSteps()[0]; const o = mapOff(P().size); view.cx = (tx - o) * TS + TS / 2; view.cy = TOP + (ty - o) * TS; clampView() }, [tx, ty]); await p.waitForTimeout(150);
  await tapTile(tx, ty); const tw = Date.now();
  for (let k = 0; k < 40; k++) { await p.waitForTimeout(100); const a = await A(); if (!a.path && a.x === tx && a.y === ty) break }
  const w1 = await E(([tx, ty]) => { const a = window.__SC.explore.AST, w = window.__SC.world; return { x: a.x, y: a.y, ring: w.ringOf(tx, ty), clr: [[0, 0], [2, 0], [0, 2], [-2, 0], [1, 1]].every(([dx, dy]) => !w.fogged(0, tx + dx, ty + dy)), open: w.isOpen(0, ty * MW + tx) } }, [tx, ty]);
  const secs = (Date.now() - tw) / 1000;
  check(dev, `Tap a tile: it walks there quickly (11 tiles in ${secs.toFixed(1)} s), the mist clears in a radius of 2 and that ground opens for building`, w1.x === tx && w1.y === ty && w1.ring === 1 && w1.clr && w1.open && secs < 3.5, JSON.stringify(w1));
  await p.screenshot({ path: `${out}/e-${dev}-walk.png` });
  await E(() => { view.z = startScale(); clampView() }); await p.waitForTimeout(900);   // back to the normal zoom: the camera catches up
  const cam = await E(() => { const a = window.__SC.explore.AST, o = mapOff(P().size); return { dx: Math.abs(view.cx - ((a.x - o) * TS + TS / 2)), dy: Math.abs(view.cy - (TOP + (a.y - o) * TS)) } });
  check(dev, 'The camera follows the astronaut', cam.dx < TS * 1.5 && cam.dy < TS * 1.5, JSON.stringify(cam));
  // ---- paths go around buildings ----
  const pt = await E(() => { const X = window.__SC.explore, p = S.pl[0]; for (let y = 16; y <= 22; y++) p.grid[y * MW + 27] = { t: 'hab', l: 1, dis: 0 }; reindex();
    const L = X.pathTo(0, 25, 19, 29, 19); const bad = L.some(([x, y]) => !X.walkable(0, x, y)); for (let y = 16; y <= 22; y++) p.grid[y * MW + 27] = null; reindex(); return { n: L.length, bad, end: L[L.length - 1].join() } });
  check(dev, 'Paths go around a wall of buildings', pt.n > 4 && !pt.bad && pt.end === '29,19', JSON.stringify(pt));
  // ---- locked rings: thick mist ----
  const lk = await E(() => { const a = window.__SC.explore.AST; return [a.x - 3, a.y] });   // ring 2 (locked at Star City)
  await p.waitForTimeout(900);   // the camera settles
  const lk0 = await A(); await E(() => { document.getElementById('toast').innerHTML = ''; const f = worldTap; window.__wt = []; worldTap = function (x, y) { const [qx, qy] = toCv(x, y); window.__wt.push([Math.floor((qx - view.ox) / view.s / TS), Math.floor(((qy - view.oy) / view.s - TOP) / TS), window.__SC.explore.exploring]); return f(x, y) } }); await tapTile(...lk); await p.waitForTimeout(300);
  const lk1 = await E(() => ({ tl: window.__tl.join(' | '), now: Math.round(performance.now()), q: typeof toastQ !== 'undefined' ? toastQ.join('|') : '', th: S._thick, t: document.getElementById('toast').textContent, a: window.__SC.explore.AST.path.length, ring: window.__SC.world.ringOf(window.__SC.explore.AST.x - 3, window.__SC.explore.AST.y) }));
  check(dev, 'A locked ring: "Reach Metropolis to go further", and it doesn\'t walk', /Reach Metropolis to go further/.test(lk1.t) && lk1.a === 0 && lk1.ring === 2, JSON.stringify(lk1) + JSON.stringify(await E(() => window.__wt)) + JSON.stringify(lk));
  await p.waitForTimeout(4200);
  const tu2 = await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id);
  check(dev, 'The "Thick mist" guide appears', tu2 === 'mist', tu2);
  await p.screenshot({ path: `${out}/e-${dev}-thick.png` });
  await E(() => tutClose(true)); await p.waitForTimeout(200);
  // ---- keys (PC) ----
  if (!touch) {
    const k0 = await A(); await p.keyboard.down('a'); await p.waitForTimeout(650); await p.keyboard.up('a'); await p.waitForTimeout(400);
    const k1 = await A(); const v0 = await E(() => view.cx);
    check(dev, 'Holding A walks left (about 5 tiles a second)', k0.x - k1.x >= 2 && k0.x - k1.x <= 5 && k1.y === k0.y, JSON.stringify([k0.x, k1.x]));
    await p.keyboard.down('ArrowDown'); await p.waitForTimeout(250); await p.keyboard.up('ArrowDown'); await p.waitForTimeout(400);
    const k2 = await A();
    check(dev, 'Arrow keys step too', k2.y > k1.y, JSON.stringify([k1.y, k2.y]));
    // drag pans, and the camera stops following until the next walk
    const r = await E(() => { const q = document.getElementById('world').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
    const c0 = await E(() => view.cx); await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.mouse.move(r.x - 150, r.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500);
    const c1 = await E(() => view.cx);
    check(dev, 'Dragging pans the map, and the camera lets it stay there', c1 - c0 > 60, JSON.stringify([c0, c1]));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  } else {
    // pinch zooms (touch): two fingers moving apart
    const z0 = await E(() => view.z);
    const cdp = await ctx.newCDPSession(p); const r = await E(() => { const q = document.getElementById('world').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
    const tp = (d) => [{ x: r.x - d, y: r.y, id: 1 }, { x: r.x + d, y: r.y, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(20) });
    for (const d of [40, 70, 100, 130]) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(d) }); await p.waitForTimeout(40) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300);
    const z1 = await E(() => view.z);
    check(dev, 'Pinching zooms in while exploring', z1 > z0, JSON.stringify([z0, z1]));
    await tapEl('bExpl'); await p.waitForTimeout(300);
  }
  // ---- build mode: it sits on a rock, light dim, zzz ----
  const sit = await E(() => { const X = window.__SC.explore; return { ex: X.exploring, st: X.AST.state, saved: JSON.stringify(P().astro), at: [X.AST.x, X.AST.y].join() } });
  check(dev, (touch ? 'Tapping Explore again' : 'Esc') + ' goes back to building; the astronaut sits where it was and its place is saved', !sit.ex && sit.st === 'sit' && sit.saved === `{"x":${sit.at.split(',')[0]},"y":${sit.at.split(',')[1]}}`, JSON.stringify(sit));
  await E(() => { const a = window.__SC.explore.AST, o = mapOff(P().size); view.cx = (a.x - o) * TS + TS / 2; view.cy = TOP + (a.y - o) * TS; view.z = zoomSteps()[zoomSteps().length - 1]; clampView() }); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/e-${dev}-sit.png` });
  // back in Explore (E on PC): it hops up, the light blinks on, it stretches
  if (touch) await tapEl('bExpl'); else await p.keyboard.press('e');
  await p.waitForTimeout(150);
  const wk = await E(() => window.__SC.explore.AST.state);
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}/e-${dev}-wake.png` }); await p.waitForTimeout(800);
  const wk2 = await E(() => ({ st: window.__SC.explore.AST.state, ex: window.__SC.explore.exploring }));
  check(dev, (touch ? 'Explore' : 'E') + ' again: it wakes (hop, light, stretch) and stands', wk === 'wake' && wk2.st === 'stand' && wk2.ex, JSON.stringify([wk, wk2]));
  // ---- Venus: its own astronaut, on a jet pack over the clouds ----
  const lunaAt = await E(() => JSON.stringify(S.pl[0].astro));
  await E(() => { S.cur = 7; renderAll() }); await p.waitForTimeout(4300);
  const vn = await E(() => { const X = window.__SC.explore, a = X.AST, p = S.pl[7]; return { pi: a.pi, st: a.state, size: p.size, cloud: X.walkable(7, a.x - 5, a.y + 2) && isCloud(7, (a.y + 2) * MW + a.x - 5) } });
  check(dev, 'Venus: its own arrival; the astronaut can cross the clouds (jet pack)', vn.pi === 7 && vn.st === 'stand' && vn.size === 40 && vn.cloud, JSON.stringify(vn));
  await E(() => { const a = window.__SC.explore.AST; window.__SC.explore.walkTo(a.x - 5, a.y + 2) }); await p.waitForTimeout(1600);
  await p.screenshot({ path: `${out}/e-${dev}-venus.png` });
  // ---- Io: vents stop it ----
  await E(() => { S.cur = 3; renderAll() }); await p.waitForTimeout(4300);
  const io = await E(() => { const X = window.__SC.explore; let v = null; for (let i = 0; i < 1600 && v === null; i++) { const [x, y] = tileXY(i); if (isVent(3, i) && window.__SC.world.ringOpen(window.__SC.world.ringOf(x, y))) v = [x, y] }
    return { v, walk: v && X.walkable(3, ...v), st: X.AST.state } });
  check(dev, 'Io: lava vents can\'t be walked on', io.v && io.walk === false && io.st === 'stand', JSON.stringify(io));
  await E(() => { S.cur = 0; renderAll() }); await p.waitForTimeout(500);
  const back = await E(() => JSON.stringify({ x: window.__SC.explore.AST.x, y: window.__SC.explore.AST.y }));
  check(dev, 'Each planet keeps its own astronaut: back on Luna it is where it was left', back === lunaAt, JSON.stringify([back, lunaAt]));
  // ---- saved ----
  const sv = await E(() => { save(); const j = upgradeSave(JSON.parse(localStorage.getItem('starcolony_save'))); return { l: JSON.stringify(j.pl[0].astro), v: JSON.stringify(j.pl[7].astro), core: j.pl[0].core, exp: j.exp } });
  check(dev, 'Saved: each planet\'s astronaut, the opened world', sv.l === lunaAt && sv.v !== 'undefined' && sv.core === 12 && sv.exp === 1, JSON.stringify(sv));
  await E(() => window.__SC.explore.exitExplore(true));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  await ctx.close();
  if (!once) { once = true;
    // ---- how long each ring takes to clear: a bot walks to the nearest misty tile until the ring is clear ----
    const { ctx: c2, p: p2 } = await open(b, url, 'pc');
    await startWith(p2, SETUP);
    const rt = await p2.evaluate(() => { const X = window.__SC.explore, w = window.__SC.world; S.stage = 6; S.cur = 0; renderAll(); X.enterExplore(); const out = [];
      let [x, y] = X.landSpot(0); w.clearMist(0, x, y, 2);
      for (let r = 1; r <= 4; r++) { let t = 0, steps = 0; const todo = () => { const L = []; for (let ay = 0; ay < 40; ay++) for (let ax = 0; ax < 40; ax++) if (w.ringOf(ax, ay) === r && w.fogged(0, ax, ay) && X.walkable(0, ax, ay)) L.push([ax, ay]); return L };
        for (let g = 0; g < 400; g++) { const L = todo(); if (!L.length) break; L.sort((a, b2) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b2[0] - x, b2[1] - y)); const P2 = X.pathTo(0, x, y, ...L[0]); if (!P2) break;
          for (const [nx, ny] of P2) { t += Math.hypot(nx - x, ny - y) / X.AST_SPEED; x = nx; y = ny; steps++; w.clearMist(0, x, y, 2) } }
        out.push({ ring: r, size: w.RINGS[r - 1].size, tiles: (() => { let n = 0; for (let ay = 0; ay < 40; ay++) for (let ax = 0; ax < 40; ax++) if (w.ringOf(ax, ay) === r) n++; return n })(), secs: Math.round(t), steps, left: todo().length }) }
      X.exitExplore(true); return out });
    console.log('ring times (bot, 5 tiles/s, mist radius 2):', JSON.stringify(rt));
    check('all', 'The bot clears every ring completely (time per ring printed above)', rt.length === 4 && rt.every(r => r.left === 0 && r.secs > 0), JSON.stringify(rt));
    await c2.close();
    // ---- a 3.1 save: only archived, never moved or continued ----
    const V1 = JSON.stringify({ v: 1, ver: '3.1.2', cr: 4321, pop: 123, stage: 2, t: 3600, when: 1765000000000, pl: [0, 1, 2, 3, 4, 5].map(i => ({ grid: [], size: 8, col: i === 0, stock: 0, scan: null })) });
    const { ctx: c3, p: p3 } = await open(b, url, 'phone', { before: `if(!sessionStorage.getItem('v1')){sessionStorage.setItem('v1','1');localStorage.clear();localStorage.setItem('starcolony_save',${JSON.stringify(V1)})}` });
    const v1 = await p3.evaluate(() => ({ arch: JSON.parse(localStorage.getItem('starcolony_save_31') || 'null'), map: localStorage.getItem('starcolony_save_v2map'), t: S.t, cr: S.cr, v: S.v, newShown: getComputedStyle(document.getElementById('bNew')).display !== 'none', btn: document.getElementById('bStart').textContent }));
    check('all', 'A 3.1 save on first open is only archived: no Map backup, not moved, not continued; the game starts fresh (no "continue" choice)',
      v1.arch && v1.arch.cr === 4321 && v1.arch.v === 1 && v1.map === null && v1.t === 0 && v1.cr !== 4321 && v1.v === 3 && !v1.newShown, JSON.stringify({ ...v1, arch: !!v1.arch }));
    await p3.evaluate(() => { window.__intro.t = 10; document.getElementById('bStart').click() }); await p3.waitForTimeout(900);
    await p3.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none'; modalAt = -1e9; document.getElementById('bMenu').click() }); await p3.waitForTimeout(300);
    await p3.evaluate(() => { modalAt = -1e9; document.getElementById('mArch').click() }); await p3.waitForTimeout(300);
    const ar = await p3.evaluate(() => document.getElementById('mbox').textContent);
    check('all', 'The 3.1 colony can be exported from Menu → 3.1 archive; no Map backup button for it', /3\.1 archive/.test(ar) && /export/i.test(ar), ar.slice(0, 120));
    await c3.close();
  }
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
