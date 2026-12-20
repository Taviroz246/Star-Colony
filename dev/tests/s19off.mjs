// Stage 6 part 4: offline lines ("While you were away"). Usage: DEVS=phone,pc,hd,short node s19off.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// Galactic Hub; Luna, Venus and Proxima b colonized (12x12); the Gate at stage 3 (Coolant loop) with its ice in; the Elevator at stage 1
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 3000; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.stage = 6; s.pop = 60; s.rs = 0;
  s.cr = 2e7; s.mi = 5e6; s.circ = 0; s.hull = 5000; s.cryo = 5000; s.alloy = 300; s.glass = 0; s.chap = 4; s.chs = [{ t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }]; s.mis = 0;
  for (const pi of [0, 7, 8]) { const p = s.pl[pi]; p.col = true; p.size = 12; p.grid[START] = { t: 'hab', l: 1, dis: 0 } }
  s.pl[7].plat = {}; for (const i of around(7, START, 1)) s.pl[7].plat[i] = 1;
  const L = s.pl[0].grid; for (const [x, y, t] of [[1, 0, 'lab'], [4, 0, 'solar'], [5, 0, 'solar'], [6, 0, 'solar'], [7, 0, 'solar'], [8, 0, 'hab'], [9, 0, 'hab'], [10, 0, 'hab']]) L[y * MW + x] = { t, l: 3, dis: 0 };
  s.gate = { stage: 2, on: true, got: { ice: 800 } }; s.mp.elev = { stage: 0, on: true, got: {} };
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
// places the Gate, the Elevator, Storages, a Refinery, a Fabricator and Orbital Relays (Venus -> Luna -> Gate), with beams
const BUILD = () => { const p0 = S.pl[0], G = p0.grid, free = j => j >= 0 && !G[j] && bigReserved(0, j) === null && !depKey(0, ...tileXY(j));
  const spot = t => { for (let y = 2; y < 12; y++)for (let x = 0; x + BIG[t].n - 1 < 12; x++) { const i = y * MW + x; if (!bigSpaceWhy(t, 0, i)) return i } return -1 };
  const ga = spot('gate'); G[ga] = { t: 'gate', l: 1, dis: 0 }; const ea = spot('elev'); G[ea] = { t: 'elev', l: 1, dis: 0 };
  const near = (a, n) => { for (let r = 1; r < 4; r++)for (let dy = -r - n; dy <= r; dy++)for (let dx = -r; dx <= r + n; dx++) { const [x, y] = tileXY(a), j = (y + dy) * MW + x + dx; if (x + dx >= 0 && x + dx < 12 && y + dy >= 0 && y + dy < 12 && free(j)) return j } return -1 };
  const put = (j, g) => { G[j] = g; reindex(); return g };
  const s1 = put(near(ea, 3), { t: 'store', l: 3, dis: 0, st: 300 }); const orbL = put(near(ga, 2), { t: 'orb', l: 3, dis: 0 });
  const ref = put(near(ga, 2), { t: 'refin', l: 3, dis: 0 }); const s2 = put(near(ga, 2), { t: 'store', l: 3, dis: 0, st: 300 }); const fab = put(near(ga, 2), { t: 'fab', l: 3, dis: 0, rec: 'circ' });
  const V = S.pl[7].grid; let vj = -1; for (const i of around(7, START, 1)) if (!V[i]) { vj = i; break }
  V[vj] = { t: 'orb', l: 3, dis: 0, buf: 300 }; reindex();
  S.beams.push({ f: s1.id, t: G[ea].id }, { f: orbL.id, t: G[ga].id }, { f: s2.id, t: ref.id }); S.olinks.push({ f: V[vj].id, t: orbL.id });
  S.lq = 600; lunaSync(); return { ga, ea, probs: S.beams.map(b => beamProblem(b) || '').join('|') } };
const modalText = () => document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '';
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  await startWith(p, SETUP);
  const bu = await E(BUILD);
  check(dev, 'Setup: Gate, Elevator, Storages, Refinery, Fabricator, Orbital Relays; all beams work', bu.ga >= 0 && bu.ea >= 0 && bu.probs === '||', JSON.stringify(bu));
  if (!once) { once = true;
    const s = await E(() => [...document.scripts].map(x => x.src.split('/').pop()).filter(x => x).join());
    check('all', 'away.js loads after chapters.js', /chapters\.js,away\.js/.test(s), s);
  }
  // visitors and their requests, a contract: their timers must not move offline
  const v0 = await E(() => { S.vis = { kind: Object.keys(VK)[0], name: 'Ada', offer: { k: 'lq', need: 50, T: 300, rew: { cr: 1 } }, until: S.t + 100 };
    S.reqs = [{ id: 1, kind: Object.keys(VK)[0], name: 'Bo', k: 'lq', need: 999, left: 77, T: 300, rew: { cr: 1 } }]; S.con = [];
    return { t: S.t, until: S.vis.until, left: S.reqs[0].left, rep: S.rep, hap: S.hap } });
  // ---- run A: 2 hours away (3 h asked), progress on the Gate and the Elevator, relay, crafting ----
  const A = await E(() => { const q = { ref: S.net.refined || 0, circ: S.circ, glass: S.glass, gl: S.gate.got.sulf || 0, el: S.mp.elev.got.lq || 0 }; const R = window.__SC.auto.offlineRun(3 * 3600);
    window.__SC.auto.awayPending = R; return { sec: R.sec, capped: R.capped, orb: Math.round(R.orb), big: R.big.map(x => x.text + (x.now !== undefined ? ' now ' + x.now : '')), got: R.got.map(([k, v]) => k + ':' + Math.round(v)).join(' '),
      sulf: Math.round(S.gate.got.sulf || 0), el: Math.round(S.mp.elev.got.lq || 0), circ: Math.round(S.circ - q.circ), ref: Math.round((S.net.refined || 0) - q.ref), toasts: document.getElementById('toast').children.length } });
  check(dev, 'Offline is capped at 2 hours', A.sec === 7200 && A.capped, JSON.stringify({ sec: A.sec, capped: A.capped }));
  check(dev, 'Orbital Relays run offline: Venus sulfur reaches the Luna relay and goes on into the Gate', A.orb >= 299 && A.sulf >= 299, JSON.stringify({ orb: A.orb, sulf: A.sulf }));
  check(dev, 'Beam deliveries reach the Elevator offline (Storage → Elevator)', A.el >= 299, A.el);
  check(dev, 'Beam-fed Refinery and the Fabricator run offline: Glass refined from beamed Lunar Quartz, then made into Circuits (Glass started at 0)', A.circ > 0 && A.ref > 0 && new RegExp('circ:' + A.circ).test(A.got), A.got + ' circ+' + A.circ + ' refined ' + A.ref);
  check(dev, 'Report data: "Warp Gate stage 3: +23%" (sulfur 300 of 500, ice already in) and "Space Elevator stage 1: +N%"',
    A.big.includes('Warp Gate stage 3: +23% now 85') && A.big.some(x => /^Space Elevator stage 1: \+(\d+)% now \1$/.test(x)), JSON.stringify(A.big));
  check(dev, 'No toasts pop up during the catch-up', A.toasts === 0, A.toasts);
  const v1 = await E(() => ({ t: S.t, until: S.vis && S.vis.until, left: S.reqs[0] && S.reqs[0].left, rep: S.rep, hap: S.hap }));
  check(dev, 'Visitors, their requests and the game clock stay frozen offline', JSON.stringify(v0) === JSON.stringify(v1), JSON.stringify([v0, v1]));
  const cap = await E(() => { const c0 = S.circ; S.circ = capOf('circ'); S.glass = capOf('glass'); S.alloy = capOf('alloy'); const R = offlineRun(1200); const r = { got: R.got.map(([k, v]) => k + ':' + Math.round(v)).join(' '), lost: Math.round(R.capLost), atCap: S.circ <= capOf('circ') + 1e-6 }; S.circ = c0; return r });
  check(dev, 'Over the Warehouse cap: nothing counted as made, the overflow shows as lost', !/circ:/.test(cap.got) && cap.lost > 0 && cap.atCap, JSON.stringify(cap));
  await E(() => { S.vis = null; S.reqs = [] });
  await p.waitForTimeout(2500);
  const rep = await E(modalText);
  check(dev, 'The report shows: 2 h, relay line, Gate and Elevator progress, Circuits made, the honest footnote',
    /While you were away/.test(rep) && /2 h 0 min/.test(rep) && /Sent between worlds by Orbital Relay/.test(rep) && /Warp Gate stage 3: \+23%now 85%/.test(rep) && /Space Elevator stage 1: \+\d+%now \d+%/.test(rep) && /Circuits made/.test(rep) && /Orbital Relays/.test(rep) && /megaproject deliveries/.test(rep) && /Visitors and their timers wait for you/.test(rep), rep.slice(0, 400));
  await p.screenshot({ path: `${out}/o-${dev}-report.png` });
  const n1 = await E(() => S.awayN);
  check(dev, 'Showing the report counts it (S.awayN)', n1 === 1, n1);
  // the first-report guide
  await E(() => { S.tut.away = 0; modalAt = -1e9; document.querySelector('#modal [data-close]').click() });
  await p.waitForTimeout(2600);
  const tu = await E(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, t: document.body.innerText.match(/automated chains[^\n]*/)?.[0] || '' }));
  check(dev, 'After the first report closes, the "While you were away" guide appears', tu.id === 'away' && /Refineries and Fabricators/.test(tu.t), JSON.stringify(tu));
  await p.screenshot({ path: `${out}/o-${dev}-guide.png` });
  const tu2 = await E(() => { const n = document.querySelectorAll('#tutbox button, .tutbox button').length; tutClose(true); return { n, done: S.tut.away } });
  check(dev, 'The guide closes and is remembered', tu2.done === 1, JSON.stringify(tu2));
  // ---- run B: a stage finishes offline; the megaproject celebration waits until the report is closed ----
  const B2 = await E(() => { const M = window.__SC.mega.MEGAS.elev; S.mp.elev = { stage: 4, on: true, got: { ...M.stages[4].need } }; S.gate.got = { ice: 800, sulf: 499 };
    const o = S.pl[7].grid.find(g => g && g.t === 'orb'); o.buf = 50; const R = window.__SC.auto.offlineRun(600); window.__SC.auto.awayPending = R;
    return { big: R.big.map(x => x.text + (x.done ? ' ✓' : '')), gate: S.gate.stage, gon: S.gate.on, elev: S.mp.elev.stage, held: window.__SC.away.held.length, celeb: !!celeb, toasts: document.getElementById('toast').children.length } });
  check(dev, 'Stages can finish offline: "Warp Gate stage 3: Coolant loop complete", "Space Elevator stage 5: Orbital port complete"; the next Gate stage waits to be started',
    B2.big.includes('Warp Gate stage 3: Coolant loop complete ✓') && B2.big.includes('Space Elevator stage 5: Orbital port complete ✓') && B2.gate === 3 && !B2.gon && B2.elev === 5, JSON.stringify(B2));
  await p.waitForTimeout(800);
  const h = await E(() => ({ held: window.__SC.away.held.length, celeb: !!celeb }));
  check(dev, 'The megaproject celebration is held while the report is waiting', h.held === 1 && !h.celeb && B2.toasts === 0, JSON.stringify(h));
  await p.waitForTimeout(2000);
  const rep2 = await E(modalText);
  check(dev, 'Report: both completions with ✓ done', /Warp Gate stage 3: Coolant loop complete✓ done/.test(rep2) && /Space Elevator stage 5: Orbital port complete✓ done/.test(rep2), rep2.slice(0, 300));
  await p.screenshot({ path: `${out}/o-${dev}-report2.png` });
  await E(() => { modalAt = -1e9; document.querySelector('#modal [data-close]').click() }); await p.waitForTimeout(2000);
  const c = await E(() => ({ celeb: !!celeb, t: (document.getElementById('celeb') || {}).textContent || '', held: window.__SC.away.held.length }));
  check(dev, 'After the report closes, the "SPACE ELEVATOR · Megaproject complete" celebration plays', c.celeb && /Megaproject complete/.test(c.t) && /housing everywhere/.test(c.t) && c.held === 0, JSON.stringify({ ...c, t: c.t.slice(0, 80) }));
  await E(() => { if (typeof celebClose === 'function') celebClose() });
  // Gate window text matches what happens
  await E(() => { closeModal(); S.gate.on = true; S.cur = 0; renderAll(); const e = gateAt(); window.__SC.tileClick(e.i) }); await p.waitForTimeout(400);
  const gw = await E(modalText);
  check(dev, 'Gate window: "Beam deliveries keep running while you\'re away (up to 2 hours) … starting the next stage waits for you"', /Beam deliveries keep running while you're away \(up to 2 hours\), and a stage can finish then; starting the next stage waits for you/.test(gw), gw.slice(-200));
  await E(() => closeModal());
  // ---- a real reload after 3 hours closed: the catch-up runs once, from the save ----
  await E(() => { S.mp.elev = { stage: 0, on: true, got: {} }; S.lq = 600; lunaSync(); S.tut.away = 1; save() });
  // the page saves again as it unloads, so the save is set back 3 hours by a script that runs before the game loads
  await p.addInitScript(() => { if (sessionStorage.getItem('back3h')) return; sessionStorage.setItem('back3h', '1'); const j = JSON.parse(localStorage.getItem('starcolony_save')); j.when = Date.now() - 3 * 3600e3; localStorage.setItem('starcolony_save', JSON.stringify(j)) });
  await p.reload(); await p.waitForTimeout(500);
  await E(() => { window.__SC.chQuiet = true; window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(3500);
  const rl = await E(modalText);
  check(dev, 'Reload after 3 hours: the report shows 2 h (the most that counts) and Elevator progress', /While you were away/.test(rl) && /2 h 0 min \(the most that counts\)/.test(rl) && /Space Elevator stage 1: \+\d+%/.test(rl), rl.slice(0, 300));
  const n2 = await E(() => S.awayN);
  check(dev, 'S.awayN was saved and counts on', n2 === 3, n2);
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  await ctx.close();
}
// a save without the field gets a safe default
{ const { ctx, p } = await open(b, url, 'pc'); const r = await p.evaluate(() => { const j = JSON.parse(JSON.stringify(saveData())); delete j.awayN; const s = upgradeSave(j); return { ok: !!s, n: s.awayN || 0, when: TUTS.away.when.call ? 1 : 0 } });
  check('all', 'Older save without awayN loads (counts as 0, no guide yet)', r.ok && r.n === 0, JSON.stringify(r)); await ctx.close() }
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
