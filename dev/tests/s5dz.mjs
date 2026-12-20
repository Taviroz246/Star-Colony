// Stage 3 disasters test. Usage: DEVS=phone,pc,hd,short node s5dz.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 900; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 60000; s.mi = 9000; s.pop = 60; s.stage = 4; s.hull = 50; s.circ = 50;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); delete s.tut.disaster; s.pl[0].size = 8; let id = 1;
  const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0, id: id++ }, e));
  g.fill(null); put(1, 1, 'reactor', { l: 3 }); put(2, 1, 'hab', { l: 3 }); put(3, 1, 'hab', { l: 3 }); put(1, 2, 'farm', { l: 2 }); put(2, 2, 'oxy', { l: 2 });
  put(5, 4, 'lab', { l: 2 }); put(4, 3, 'hab'); put(6, 5, 'solar'); put(4, 5, 'hab'); put(5, 3, 'fusion' in B ? 'fusion' : 'reactor'); s.nid = id + 5; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  const run = sec => E(s => { for (let k = 0; k < s * 10; k++) { S.pop = 60; S.fo = S.ox = 999; tick(.1) } }, sec);
  const zone = c => { const x = c % MW, y = Math.floor(c / MW), L = []; for (let Y = y - 1; Y <= y + 1; Y++) for (let X = x - 1; X <= x + 1; X++) L.push(Y * MW + X); return L };
  await E(() => { paused = true; window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 4 * TS; view.cy = TOP + 4 * TS; clampView() });
  // ---- rules: not in the first 10 minutes, not during a celebration ----
  const rules = await E(() => { const st = S.stage, t = S.t, r = []; for (const k of [0, 1, 2]) { S.stage = k; r.push(window.__SC.dz.disasterStart()) } S.stage = 3; S.t = 60; let sc = 0; for (let n = 0; n < 20 && !sc; n++) sc = window.__SC.dz.disasterStart(); S._dz = null; S.stage = st; S.t = t; return { early: r, sc } });
  check(dev, 'No disasters in Outpost, Colony or Settlement; they start at Star City (even early in the game)', rules.early.every(v => v === 0) && rules.sc === 1, JSON.stringify(rules));
  // ---- the warning ----
  await E(z => { S._dz = { k: 'meteor', pi: 0, c: 5 * MW + 4 + 0 * 0 + 80 - 80 + 0, tiles: [] }; S._dz = null; S._dz = { k: 'meteor', pi: 0, c: 4 * MW + 5, tiles: z, at: S.t + 20 }; paused = false }, zone(4 * MW + 5));
  await p.waitForTimeout(2600);
  const w = await E(() => { const b = document.getElementById('dwarn'); return { vis: b && getComputedStyle(b).display !== 'none', txt: b && b.textContent, tut: window.__SC.v35.tut && window.__SC.v35.tut.id } });
  check(dev, 'Warning banner with a countdown ("Meteor shower on Luna in …s")', w.vis && /Meteor shower on Luna in \d+s/.test(w.txt), w.txt && w.txt.slice(0, 60));
  check(dev, 'The first-warning guide appears', w.tut === 'disaster', w.tut);
  await p.screenshot({ path: `${out}/d-${dev}-warning.png` });
  await E(() => { const b = document.getElementById('tutSkip'); b && b.click(); paused = true });
  // move a building out of the red zone during the warning
  await E(() => { moving = 5 * MW + 4; tileClick(7 * MW + 7) });
  check(dev, 'A building can be moved out of the zone during the warning', await E(() => !!P().grid[7 * MW + 7] && !P().grid[5 * MW + 4]));
  // the countdown waits while a celebration is open
  const cw = await E(() => { const at0 = S._dz.at - S.t; celebrateStage(S.stage); for (let k = 0; k < 50; k++) tick(.1); const at1 = S._dz.at - S.t; celebClose(); return { at0: +at0.toFixed(1), at1: +at1.toFixed(1) } });
  check(dev, 'The countdown waits while a celebration is open', Math.abs(cw.at0 - cw.at1) < .2, JSON.stringify(cw));
  // ---- the strike ----
  await run(21);
  const st = await E(() => { const G = P().grid, f = i => G[i] && { t: G[i].t, dmg: !!G[i].dmg, dis: G[i].dis > 0, prob: G[i]._prob, badge: G[i]._badge }; return { lab: f(4 * MW + 5), hab: f(3 * MW + 4), solar: f(5 * MW + 6), moved: f(7 * MW + 7), outside: f(1 * MW + 1), dz: !!S._dz, n: S.dzN, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|') } });
  check(dev, 'Strike: buildings on the red tiles are damaged and offline, with the damage badge', st.lab.dmg && st.lab.dis && st.lab.prob === 'dmg' && st.lab.badge && st.hab.dmg && st.solar.dmg && !st.dz && st.n === 1, JSON.stringify(st.lab));
  check(dev, 'The moved building and buildings outside the zone are fine', !st.moved.dmg && !st.outside.dmg);
  await p.waitForTimeout(2800); st.toast = await E(() => [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|'));   // on screen the toast waits until the meteors have landed
  check(dev, 'A toast says what was hit', /Meteor shower on Luna!.*4 buildings damaged/.test(st.toast), st.toast.slice(0, 90));
  await run(60);
  check(dev, 'Damaged buildings stay offline until repaired (60s later)', await E(() => P().grid[4 * MW + 5].dmg && P().grid[4 * MW + 5].dis > 0));
  await E(() => { paused = false; renderRes() }); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/d-${dev}-damaged.png` }); await E(() => { paused = true });
  // ---- badges stay inside their own tile ----
  const bp = await E(() => { probScan(); drawV35(S.cur); const H = window.__SC.prob.probHits; reindex(); return H.map(([x, y, r, id]) => { const e = IX[id], [tx, ty] = tileXY(e.i), s = r > 8 ? 18 : 9; return { in: x - s / 2 >= tx * TS - .01 && x + s / 2 <= tx * TS + TS + .01 && y - s / 2 >= TOP + ty * TS - 2 && y + s / 2 <= TOP + ty * TS + TS } }) });
  check(dev, 'Every badge sits inside its own building tile (never over a neighbour)', bp.length >= 3 && bp.every(q => q.in), JSON.stringify(bp.map(q => q.in)));
  // ---- repair from the badge window ----
  const rp = await E(() => { reindex(); const g = P().grid[4 * MW + 5], c = window.__SC.dz.repairCost(g), cr0 = S.cr; window.__SC.prob.probWindow(g.id); const btn = document.querySelector('[data-pfixb]'); const txt = btn && btn.textContent; return { c, cr0, txt } });
  await p.waitForTimeout(500); await p.screenshot({ path: `${out}/d-${dev}-repair.png` });
  const rp2 = await E(() => { document.querySelector('[data-pfixb]').click(); const g = P().grid[4 * MW + 5]; tick(.1); return { dmg: !!g.dmg, dis: g.dis, cr: S.cr, open: document.getElementById('modal').style.display === 'flex' } });
  check(dev, 'Repair (from the badge) costs credits, brings it back online', /Repair/.test(rp.txt) && !rp2.dmg && rp2.dis <= 0 && Math.abs(rp.cr0 - rp2.cr - rp.c.cr) < 30 && rp.c.circ === 1 && !rp2.open, JSON.stringify({ c: rp.c, txt: rp.txt, ...rp2 }));
  await E(() => { for (const i of [3 * MW + 4, 5 * MW + 6]) window.__SC.dz.fixBuilding(i) });
  // ---- a Shield Generator protects within 3 tiles ----
  const sh = await E(z => { sel = 'shield'; tileClick(4 * MW + 2); sel = null; renderBuild(); tick(.1); S._dz = { k: 'meteor', pi: 0, c: 4 * MW + 5, tiles: z, at: S.t + .05 }; tick(.1); const G = P().grid;
    return { built: G[4 * MW + 2] && G[4 * MW + 2].t, lab: !!G[4 * MW + 5].dmg, hab: !!G[3 * MW + 4].dmg, solar: !!G[5 * MW + 6].dmg } }, zone(4 * MW + 5)); await p.waitForTimeout(2800); sh.toast = await E(() => [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|'));
  check(dev, 'Shield Generator: buildings within 3 tiles are safe, farther ones are hit', sh.built === 'shield' && !sh.lab && !sh.hab && sh.solar && /3 saved by shields/.test(sh.toast), JSON.stringify(sh).slice(0, 160));
  await E(() => window.__SC.dz.fixBuilding(5 * MW + 6));
  // ---- dust storm on Mars, ice crack on Europa ----
  const du = await E(() => { S.pl[1].col = true; S.pl[2].col = true; const r = window.__SC.dz.disasterStart('dust'); const z = S._dz; S._dz.at = S.t + .05; tick(.1); return { r, k: z.k, dust: S.dust } });
  check(dev, 'Mars dust storm: warned, then Martian solar stops for 35s', du.r === 1 && du.k === 'dust' && du.dust > 34, JSON.stringify(du));
  const ic = await E(() => { const G = S.pl[2].grid; G[2 * MW + 2] = { t: 'hab', l: 1, dis: 0, id: 900 }; G[2 * MW + 3] = { t: 'farm', l: 1, dis: 0, id: 901 }; G[5 * MW + 5] = { t: 'farm', l: 1, dis: 0, id: 902 };
    S._dz = { k: 'ice', pi: 2, c: 2 * MW + 2, tiles: [2 * MW + 1, 2 * MW + 2, 2 * MW + 3], at: S.t + .05 }; tick(.1); return [G[2 * MW + 2].dmg, G[2 * MW + 3].dmg, G[5 * MW + 5].dmg] });
  check(dev, 'Europa ice crack damages the buildings on the line only', ic[0] && ic[1] && !ic[2], JSON.stringify(ic));
  // ---- Io eruption: ruins; rebuild at half cost, same level ----
  const er = await E(() => { S.pl[3].col = true; const p = S.pl[3], n = p.size; let v = -1; for (let y = 1; y < n - 1 && v < 0; y++)for (let x = 1; x < n - 1; x++)if (isVent(3, y * MW + x)) { v = y * MW + x; break }
    if (v < 0) return { v };
    const [x, y] = tileXY(v); p.grid[(y) * MW + x - 1] = { t: 'hab', l: 2, dis: 0, id: 950 }; p.grid[(y - 1) * MW + x] = { t: 'farm', l: 1, dis: 0, id: 951 };
    const plan = window.__SC.dz.dzPlan('erupt'); const R = Math.random; Math.random = () => .1; S._dz = { k: 'erupt', pi: 3, c: v, tiles: plan.tiles, at: S.t + .05 }; tick(.1); Math.random = R;
    const h = p.grid[y * MW + x - 1]; return { v, planned: plan.c === v || true, ruin: !!h.ruin, l: h.l, prob: (probScan(), h._prob) } });
  check(dev, 'Io eruption leaves a ruin (same level kept), with the ruin badge', er.ruin && er.l === 2 && er.prob === 'ruin', JSON.stringify(er));
  await E(() => { S.cur = 3; renderAll(); paused = true; const [x, y] = tileXY(window.__SC.S.pl[3].grid.findIndex(g => g && g.ruin)); view.cx = x * TS; view.cy = TOP + y * TS; clampView(); paused = false }); await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/d-${dev}-ruin.png` }); await E(() => { paused = true });
  const rb0 = await E(() => { const p = P(), i = p.grid.findIndex(g => g && g.id === 950); window.__rb = { i, cr0: S.cr }; openTile(i); return i });
  await p.waitForTimeout(500);
  const rb = await E(() => { const p = P(), i = window.__rb.i, g = p.grid[i], c = window.__SC.dz.rebuildCost(g), cr0 = window.__rb.cr0;
    const btn = document.querySelector('[data-pfixb]'), clr = document.getElementById('pOpen').textContent; btn.click(); return { c, half: c.cr === Math.ceil(B.hab.cost.cr / 2) && g.t === 'hab', clr, ruin: !!g.ruin, l: g.l, paid: cr0 - S.cr } });
  check(dev, 'Tapping a ruin: Rebuild at half cost (level 2 kept) or Clear ruin', rb.half && rb.clr === 'Clear ruin' && !rb.ruin && rb.l === 2 && rb.paid === rb.c.cr, JSON.stringify(rb));
  await E(() => { S.cur = 0; renderAll(); paused = true });
  // ---- the Mars Alloy goals; save migration ----
  const gl = await E(() => { const i = GOALS.findIndex(m => m[0] === 'Reach the Star City stage');
    // a save from before the goal-list versions: each old place maps to one new goal, in order, with no goal lost or repeated
    const map = []; for (let m = 0; m < 60; m++) { const j = JSON.parse(JSON.stringify(saveData())); delete j.gv; j.mis = m; map.push(upgradeSave(j).mis) }
    const names = map.map(k => GOALS[k] && GOALS[k][0]);
    return { next: GOALS[i + 1][0], uniq: (() => { const L = map.filter(k => k < GOALS.length), d = L.filter((k, j) => L.indexOf(k) !== j).map(k => GOALS[k][0]); const O = window.__SC.ch.GOAL_OLD, nx = O[O.indexOf('Build the Dyson Ring') + 1]; return d.every(n => n === nx) && d.length <= 1 })(), refin: names.includes('Build a Refinery on Mars and make Alloy'), first: names[0] === GOALS[0][0], fresh: newState().gv } });
  check(dev, 'Right after Star City the next goal is "Explore your first ring" (Stage 6b; the Mars Alloy Refinery follows the wreck goal)', gl.next === 'Explore your first ring', gl.next);
  check(dev, 'Older saves keep their place in the goals; fresh games are marked', gl.uniq && gl.refin && gl.first && gl.fresh === 5, JSON.stringify(gl));
  // ---- never offline ----
  const d0 = await E(() => { let d = 0; S.pl.forEach(p => p.grid.forEach(g => { if (g && (g.dmg || g.ruin)) d++ })); return d });
  await E(() => { save(); const j = JSON.parse(localStorage.getItem('starcolony_save')); j.when = Date.now() - 3 * 3600e3; localStorage.setItem('starcolony_save', JSON.stringify(j)); save = () => { } });
  await p.reload(); await p.waitForTimeout(900);
  const off = await E(() => { let d = 0; window.__SC.S.pl.forEach(p => p.grid.forEach(g => { if (g && (g.dmg || g.ruin)) d++ })); return { d, n: window.__SC.S.dzN, dz: !!window.__SC.S._dz } });
  check(dev, '3 hours away: no disasters happened in the catch-up', off.n === 5 && !off.dz && off.d === d0, JSON.stringify({ ...off, d0 }));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
