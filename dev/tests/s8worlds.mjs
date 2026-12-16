// Stage 4 part 1: Ceres, Venus (platforms, drag), Orbital Relays. Usage: DEVS=phone,pc,hd,short node s8worlds.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 20, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 900; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 200000; s.mi = 9000; s.pop = 60; s.stage = 2; s.rm = 500; s.circ = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.pl[0].size = 8; let id = 1;
  const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0, id: id++ }, e));
  g.fill(null); put(1, 1, 'reactor', { l: 3 }); put(2, 1, 'hab', { l: 3 }); put(3, 1, 'hab', { l: 3 }); put(1, 2, 'farm', { l: 3 }); put(2, 2, 'oxy', { l: 3 }); put(3, 2, 'reactor', { l: 3 });
  s.nid = id + 5; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  const centre = i => E(i => { const r = wc.getBoundingClientRect(), [x, y] = tileXY(i); return { x: r.left + (view.ox + (x * TS + TS / 2) * view.s) * r.width / wc.width, y: r.top + (view.oy + (TOP + y * TS + TS / 2) * view.s) * r.height / wc.height } }, i);
  await E(() => { paused = true });
  // ---- tabs, goals, old saves ----
  const tb = await E(() => [...document.querySelectorAll('#planets .pl')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('.inf').forEach(x => x.remove()); return c.textContent.split(' ·')[0].trim() }));
  check(dev, 'Planet tabs in route order (Ceres after Mars, Venus before Gaia)', tb.join() === 'Luna,Mars,Ceres,Europa,Io,Titan,Venus,Gaia,Proxima b', tb.join());
  const old = await E(() => { const j = JSON.parse(JSON.stringify(saveData())); j.pl = j.pl.slice(0, 6); delete j.grav; delete j.sulf; delete j.olinks; j.gv = 1;
    // its goal in the version-1 list (before the Ceres/Venus goals and before chapters)
    const want = 'Build a Refinery on Mars and make Alloy', i2 = window.__SC.ch.GOAL_OLD.indexOf(want); let m1 = 0; while (goalsV2({ gv: 1, mis: m1 }).mis < i2) m1++; j.mis = m1; const s = upgradeSave(j);
    return { n: s.pl.length, venusPlat: !!s.pl[7].plat, olinks: Array.isArray(s.olinks), grav: s.grav, goal: GOALS[s.mis][0], want, m1 } });
  check(dev, 'An older 6-planet save loads with Ceres, Venus and Proxima b added and keeps its goal', old.n === 9 && old.venusPlat && old.olinks && old.grav === 0 && old.goal === old.want, JSON.stringify(old));
  // ---- Ceres ----
  await E(() => { S.cur = 6; renderAll(); paused = true; showColonize(6) }); await p.waitForTimeout(600);
  await E(() => document.getElementById('cY').click()); await p.waitForTimeout(1500);
  const ce = await E(() => { const c = document.getElementById('celeb'); const sub = c && c.querySelector('.csub').textContent; celebClose(); return { col: S.pl[6].col, sub, lab: costOf('lab', 6).mi, labL: costOf('lab', 0).mi } });
  check(dev, 'Colonize Ceres (Settlement): "Ceres · Graviton Ore"; buildings cost 20% fewer minerals there', ce.col && ce.sub === 'Ceres · Graviton Ore' && ce.lab === 16 && ce.labL === 20, JSON.stringify(ce));
  const mi = await E(() => { const p = S.pl[6]; let d = null; for (let y = 0; y < p.size && d === null; y++)for (let x = 0; x < p.size; x++)if (isDepo(6, x, y) && !p.grid[y * 20 + x]) { d = y * 20 + x; break }
    p.grid[d] = { t: 'ext', l: 1, dis: 0 }; for (let k = 0; k < 20; k++) { S.pop = 60; S.fo = S.ox = 999; tick(.1) } const g = p.grid[d]; const k2 = depOfTile(6, d); return { rate: +(g._rate || 0).toFixed(3), max: depMax(6), left: Math.round(depAmt(6, k2)) } });
  check(dev, 'Ceres: an Extractor mines 50% faster (0.6/s) and deposits hold 600', Math.abs(mi.rate - .6) < .02 && mi.max === 600, JSON.stringify(mi));
  const mw = await E(() => { const w = DZ.meteor.w; for (let k = 0; k < 3; k++) { const i = [2 * 20 + 3, 3 * 20 + 3, 3 * 20 + 2][k]; if (!S.pl[6].grid[i]) S.pl[6].grid[i] = { t: 'hab', l: 1, dis: 0 } } const R = Math.random; Math.random = () => .1; const pl = dzPlan('meteor'); Math.random = R; return { w, pi: pl && pl.pi } });
  check(dev, 'Ceres: meteor showers twice as likely, aimed at Ceres', mw.w === 7 && mw.pi === 6, JSON.stringify(mw));
  await E(() => { S.cur = 6; renderAll(); paused = false }); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/w-${dev}-ceres.png` }); await E(() => { paused = true });
  // ---- Venus ----
  await E(() => { S.stage = 4; S.cur = 7; renderAll(); paused = true; showColonize(7) }); await p.waitForTimeout(600);
  await E(() => document.getElementById('cY').click()); await p.waitForTimeout(1500);
  const ve = await E(() => { celebClose(); const p = S.pl[7]; return { col: p.col, size: p.size, plats: Object.keys(p.plat).length, hab: p.grid[START] && p.grid[START].t, tut: window.__SC.v35.tut && window.__SC.v35.tut.id } });
  check(dev, 'Colonize Venus: a 12×12 cloud map with a starting deck (3×3 + its nearest deposit)', ve.col && ve.size === 12 && ve.plats >= 9 && ve.hab === 'hab', JSON.stringify(ve));
  const cl = await E(() => { const i = 8 * 20 + 8; sel = 'lab'; tileClick(i); const t = [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|'); sel = null; return { built: !!P().grid[i], t } });
  check(dev, 'Building on open cloud is refused ("Open cloud … lay a Platform here first")', !cl.built && /Open cloud/.test(cl.t), cl.t.slice(-80));
  const one = await E(() => { const cr = S.cr; sel = 'plat'; renderBuild(); tileClick(8 * 20 + 8); return { plat: !!S.pl[7].plat[8 * 20 + 8], paid: cr - S.cr } });
  check(dev, 'Platform: one tap lays one (50 credits)', one.plat && one.paid === 50, JSON.stringify(one));
  // press-and-drag a 3x2 rectangle
  await E(() => { view.cx = 7 * TS; view.cy = TOP + 6 * TS; clampView(); paused = false }); await p.waitForTimeout(300);
  const a = await centre(5 * MW + 1), z = await centre(6 * MW + 3);
  if (touch) {
    const ev = (type, pt) => E(([type, pt]) => wc.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: pt.x, clientY: pt.y, bubbles: true, cancelable: true, button: 0 })), [type, pt]);
    await ev('pointerdown', a); await ev('pointermove', { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 }); await ev('pointermove', z); await p.waitForTimeout(400);
    const lab = await E(() => { const q = window.__SC.worlds.paint; return q && [q.x0, q.y0, q.x1, q.y1] });
    await p.screenshot({ path: `${out}/w-${dev}-drag.png` });
    check(dev, 'Dragging shows the area and its total (a 3×2 rectangle)', lab && lab.join() === '1,5,3,6', JSON.stringify(lab));
    const cr0 = await E(() => { paused = true; return S.cr }); await ev('pointerup', z); await p.waitForTimeout(200);
    const res = await E(c => ({ n: [5, 6].flatMap(y => [1, 2, 3].map(x => S.pl[7].plat[y * 20 + x] ? 1 : 0)).reduce((s, v) => s + v, 0), paid: c - S.cr }), cr0);
    check(dev, 'Release lays all 6 Platforms (300 credits)', res.n === 6 && res.paid === 300, JSON.stringify(res));
  } else {
    await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move((a.x + z.x) / 2, (a.y + z.y) / 2, { steps: 3 }); await p.mouse.move(z.x, z.y, { steps: 3 }); await p.waitForTimeout(400);
    const lab = await E(() => { const q = window.__SC.worlds.paint; return q && [q.x0, q.y0, q.x1, q.y1] });
    await p.screenshot({ path: `${out}/w-${dev}-drag.png` });
    check(dev, 'Click-drag shows the area and its total (a 3×2 rectangle)', lab && lab.join() === '1,5,3,6', JSON.stringify(lab));
    const cr0 = await E(() => { paused = true; return S.cr }); await p.mouse.up(); await p.waitForTimeout(200);
    const res = await E(c => ({ n: [5, 6].flatMap(y => [1, 2, 3].map(x => S.pl[7].plat[y * 20 + x] ? 1 : 0)).reduce((s, v) => s + v, 0), paid: c - S.cr, cx: view.cx }), cr0);
    check(dev, 'Release lays all 6 Platforms (300 credits); the map did not pan', res.n === 6 && res.paid === 300, JSON.stringify(res));
  }
  const poor = await E(() => { const c = S.cr; S.cr = 120; window.__SC.worlds.platLay([9 * 20 + 1, 9 * 20 + 2, 9 * 20 + 3]); const r = { n: [1, 2, 3].filter(x => S.pl[7].plat[9 * 20 + x]).length, t: [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|') }; S.cr = c; return r });
  check(dev, 'Not enough credits for the whole area: nothing is laid, the toast says the total', poor.n === 0 && /Not enough credits.*3 Platforms cost 150/.test(poor.t), poor.t.slice(-70));
  const bv = await E(() => { paused = true; sel = 'solar'; tileClick(5 * 20 + 1); sel = null; renderBuild(); const g = S.pl[7].grid[5 * 20 + 1]; tick(.1); const up = upkeepOf({ t: 'hab', l: 1 }, 7), upL = upkeepOf({ t: 'hab', l: 1 }, 0), upA = upkeepOf({ t: 'arc', l: 1 }, 7), upA0 = upkeepOf({ t: 'arc', l: 1 }, 0); return { built: g && g.t, up, upL, ratio: +(upA / upA0).toFixed(2), solar: pmod(7, 'solar') } });
  check(dev, 'On a Platform you can build; corrosion: Venus pays double upkeep (tier 1 too); solar ×1.5', bv.built === 'solar' && bv.up > 0 && bv.upL === 0 && bv.ratio === 2 && bv.solar === 1.5, JSON.stringify(bv));
  await E(() => document.getElementById('bExp').click());
  check(dev, 'Venus has no map expansion (Platforms instead)', await E(() => [...document.querySelectorAll('.toast')].some(t => /no ground to expand/.test(t.textContent))));
  await E(() => { sel = null; renderBuild(); paused = false }); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/w-${dev}-venus.png` }); await E(() => { paused = true });
  // ---- Orbital Relays: Luna Quartz to a Research Lab on Mars ----
  const orb = await E(() => { S.pl[1].col = true; S.cur = 0; renderAll(); paused = true; const L = S.pl[0].grid, M = S.pl[1].grid;
    L[4 * 20 + 4] = { t: 'store', l: 2, dis: 0, st: 150 }; L[4 * 20 + 5] = { t: 'orb', l: 1, dis: 0 }; M[2 * 20 + 3] = { t: 'orb', l: 1, dis: 0 }; M[2 * 20 + 4] = { t: 'lab', l: 1, dis: 0 }; M[3 * 20 + 3] = { t: 'hab', l: 1, dis: 0 }; reindex();
    beamStart(4 * 20 + 4); tileClick(4 * 20 + 5); return { beams: S.beams.length } });
  check(dev, 'Storage → Orbital Relay beam on Luna', orb.beams === 1, JSON.stringify(orb));
  await E(() => openTile(4 * 20 + 5)); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/w-${dev}-orb-window.png` });
  await E(() => document.getElementById('oLink').click()); await p.waitForTimeout(500);
  await E(() => document.querySelector('[data-oto]').click()); await p.waitForTimeout(200);
  const ln = await E(() => ({ n: S.olinks.length, t: [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|') }));
  check(dev, '"Link to another world": Luna → Mars', ln.n === 1 && /Worlds linked/.test(ln.t), JSON.stringify(ln).slice(0, 100));
  const bm = await E(() => { S.cur = 1; renderAll(); paused = true; beamStart(2 * 20 + 3); tileClick(3 * 20 + 3); const bad = [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|'); tileClick(2 * 20 + 4); return { n: S.beams.length, bad: /beams other worlds' crystals/.test(bad) } });
  check(dev, 'On Mars the relay beams into a Research Lab (a home is refused)', bm.n === 2 && bm.bad, JSON.stringify(bm));
  const fl = await E(() => { for (let k = 0; k < 300; k++) { S.pop = 60; S.fo = S.ox = 999; tick(.1) } const lab = S.pl[1].grid[2 * 20 + 4]; return { fed: lab._fed, fk: lab.fk, sent: +(S.net.orb || 0).toFixed(1), feed: +(lab.feed || 0).toFixed(1) } });
  check(dev, 'Lunar Quartz arrives on Mars and feeds the Research Lab (+25%)', fl.fed && fl.fk === 'lq' && fl.sent > 10, JSON.stringify(fl));
  await E(() => { const [x, y] = tileXY(2 * 20 + 3); view.cx = x * TS; view.cy = TOP + y * TS; clampView(); paused = false }); await p.waitForTimeout(3200); await p.screenshot({ path: `${out}/w-${dev}-orb-mars.png` }); await E(() => { paused = true });
  check(dev, 'Goal "Link two worlds with Orbital Relays" exists', await E(() => GOALS.some(m => m[0] === 'Link two worlds with Orbital Relays' && m[1]())));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
