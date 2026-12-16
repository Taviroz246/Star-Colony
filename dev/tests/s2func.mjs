// Stage 2 rules test: placement on deposits, beams (range, cap, sharing, overflow, splitter), storage, Lunar Quartz
// totals and spending, feeding (+25%), cargo shipping from Storage, save format 2 round trip.
// Runs the simulation directly (tick) with the real-time loop paused. Usage: node s2func.mjs <gameDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const root = process.argv[2]; const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (name, ok, info = '') => { if (!ok) fails++; console.log(ok ? 'ok  ' : 'FAIL', name, info) };
const { ctx, p } = await open(b, url, 'pc');
await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false;
  s.cr = 50000; s.mi = 5000; s.rs = 500; s.pop = 60; s.stage = 2; s.tut = { extractor: 1, beam: 1 }; s.pl[0].size = 12; s.pl[0].grid[0] = { t: 'reactor', l: 3, dis: 0 }; s.pl[0].grid[1] = { t: 'reactor', l: 3, dis: 0 }; window.__SC.S = s });
await p.evaluate(() => { paused = true });
const E = (f, a) => p.evaluate(f, a);
// helpers inside the page
await E(() => {
  window.T = {
    build(t, x, y) { sel = t; const i = y * MW + x; const before = !!P().grid[i]; tileClick(i); sel = null; return !before && !!P().grid[i] && P().grid[i].t === t },
    at(x, y) { return P().grid[y * MW + x] },
    run(sec) { for (let k = 0; k < sec * 10; k++) { S.pop = 60; S.fo = S.ox = 5000; tick(.1) } },
    beam(ax, ay, bx, by) { const n = S.beams.length; beamStart(ay * MW + ax); if (!window.__SC.v35.beamMode) return 'no mode'; tileClick(by * MW + bx); const made = S.beams.length > n; if (!made) beamCancel(); return made },
    deps() { const L = []; for (let y = 0; y < P().size; y++) for (let x = 0; x < P().size; x++) if (isDepo(S.cur, x, y)) L.push([x, y]); return L },
    lastToast() { const t = document.querySelectorAll('.toast'); return t.length ? t[t.length - 1].textContent : '' }
  };
});
// --- placement ---
const deps = await E(() => T.deps());
check('Luna has deposits inside a 12x12 map', deps.length >= 2, JSON.stringify(deps));
const start = await E(() => { const L = [], o = mapOff(6); for (const k of window.__SC.v35.DEPOS[0]) { const [x, y] = k.split(',').map(Number); if (x >= o && x < o + 6 && y >= o && y < o + 6) L.push([x - o, y - o]) } return { luna: L, all: window.__SC.v35.DEPOS.map(D => [...D].length) } });
check('Luna has a deposit inside the first 6x6 map', start.luna.length >= 1, JSON.stringify(start));
const [d0, d1] = deps;
check('Extractor on a non-deposit tile is refused', !(await E(() => T.build('ext', 0, 0))), await E(() => T.lastToast()));
check('Habitat on a deposit is refused', !(await E(([x, y]) => T.build('hab', x, y), d0)), await E(() => T.lastToast()));
check('Extractor on a deposit is built', await E(([x, y]) => T.build('ext', x, y), d0));
// a free spot near the extractor for Storage
const near = await E(([x, y]) => { for (let r = 1; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= P().size || Y >= P().size) continue; if (!P().grid[Y * MW + X] && !isDepo(0, X, Y) && Math.hypot(dx, dy) <= 3) return [X, Y] } }, d0);
check('Storage built near it', await E(([x, y]) => T.build('store', x, y), near), JSON.stringify(near));
// --- an unlinked extractor fills up and goes idle ---
await E(() => T.run(40));
const idle = await E(([x, y]) => ({ buf: T.at(x, y).buf, idle: T.at(x, y)._idle }), d0);
check('Unlinked Extractor fills its buffer and shows idle', idle.buf >= 5.9 && /link a beam/.test(idle.idle), JSON.stringify(idle));
// --- beam ---
check('Beam Extractor -> Storage', await E(([a, b]) => T.beam(a[0], a[1], b[0], b[1]), [d0, near]));
await E(() => T.run(60));
const s1 = await E(([x, y]) => ({ st: T.at(x, y).st, lq: S.lq }), near);
check('Crystals arrive in Storage and count as Lunar Quartz', s1.st > 10 && Math.abs(s1.lq - s1.st) < 1e-6, JSON.stringify(s1));
check('Second beam refused at level 1 (cap 1)', !(await E(([a]) => { const g = T.at(a[0], a[1]); beamStart(a[1] * MW + a[0]); const m = !!window.__SC.v35.beamMode; beamCancel(); return m }, [d0])), await E(() => T.lastToast()));
// --- range ---
const far = await E(([x, y]) => { for (let Y = 0; Y < P().size; Y++) for (let X = 0; X < P().size; X++) if (!P().grid[Y * MW + X] && !isDepo(0, X, Y) && Math.hypot(X - x, Y - y) > 4.5) return [X, Y] }, near);
await E(([x, y]) => T.build('store', x, y), far);
check('Beam beyond 4 tiles is refused', !(await E(([a, b]) => T.beam(a[0], a[1], b[0], b[1]), [near, far])), await E(() => T.lastToast()));
// --- Lunar Quartz spending comes out of Storage ---
const before = await E(() => S.lq);
const relayAt = await E(([x, y]) => { for (let r = 1; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= P().size || Y >= P().size) continue; if (!P().grid[Y * MW + X] && !isDepo(0, X, Y)) return [X, Y] } }, near);
const relayBuilt = await E(([x, y]) => T.build('relay', x, y), relayAt);
await E(() => T.run(.2));
const after = await E(([x, y]) => ({ lq: S.lq, st: T.at(x, y).st }), near);
check('Relay Tower costs 10 Lunar Quartz, taken from Storage', relayBuilt && Math.abs((before - after.lq) - 10) < 1.5, `before ${before.toFixed(1)} after ${after.lq.toFixed(1)}`);
// --- relay extends range: storage -> relay -> far storage ---
check('Storage -> Relay beam', await E(([a, b]) => T.beam(a[0], a[1], b[0], b[1]), [near, relayAt]));
const relayFar = await E(([r, f]) => Math.hypot(r[0] - f[0], r[1] - f[1]), [relayAt, far]);
const viaRelay = await E(([a, b]) => T.beam(a[0], a[1], b[0], b[1]), [relayAt, far]);
check('Relay reaches up to 6 tiles', relayFar <= 6 ? viaRelay : !viaRelay, `relay->far ${relayFar.toFixed(1)} tiles, linked ${viaRelay}`);
// --- fair sharing: a level-2 extractor with two storages gets equal shares ---
const sh = await E(([d, a]) => {
  const ex = T.at(d[0], d[1]); ex.l = 2; S.beams = S.beams.filter(b => b.f !== ex.id);
  const spots = []; for (let r = 1; r <= 3 && spots.length < 2; r++) for (let dy = -r; dy <= r && spots.length < 2; dy++) for (let dx = -r; dx <= r && spots.length < 2; dx++) { const X = d[0] + dx, Y = d[1] + dy; if (X < 0 || Y < 0 || X >= P().size || Y >= P().size) continue; if (!P().grid[Y * MW + X] && !isDepo(0, X, Y) && Math.hypot(dx, dy) <= 4) { sel = 'store'; tileClick(Y * MW + X); sel = null; spots.push([X, Y]) } }
  for (const s of spots) T.beam(d[0], d[1], s[0], s[1]);
  const a0 = spots.map(s => T.at(s[0], s[1]).st || 0); ex.buf = 0; T.run(90); const a1 = spots.map(s => T.at(s[0], s[1]).st || 0);
  return { spots, got: a1.map((v, k) => v - a0[k]) } }, [d0]);
check('Two beams from one Extractor share equally (round-robin)', sh.got.length === 2 && sh.got[0] > 5 && Math.abs(sh.got[0] - sh.got[1]) < .05 * sh.got[0] + .5, JSON.stringify(sh.got.map(v => +v.toFixed(2))));
// --- overflow: a full Storage loses new crystals and shows it ---
const ov = await E(([s]) => { const g = T.at(s[0], s[1]); g.st = STCAP[g.l]; T.run(30); return { st: g.st, cap: STCAP[g.l], loss: P()._loss, idle: g._idle } }, [sh.spots[0]]);
check('Full Storage stays at its cap, loses the overflow and shows idle', ov.st <= ov.cap + 1e-6 && ov.loss > 0 && /lost/.test(ov.idle), JSON.stringify(ov));
// --- splitter: fill in order ---
const sp = await E(() => {
  const free = () => { for (let Y = 0; Y < P().size; Y++) for (let X = 0; X < P().size; X++) if (!P().grid[Y * MW + X] && !isDepo(0, X, Y)) return [X, Y] };
  const a = free(); sel = 'split'; tileClick(a[1] * MW + a[0]); sel = null; const g = T.at(a[0], a[1]);
  const outs = []; for (let r = 1; r <= 2 && outs.length < 2; r++) for (let dy = -r; dy <= r && outs.length < 2; dy++) for (let dx = -r; dx <= r && outs.length < 2; dx++) { const X = a[0] + dx, Y = a[1] + dy; if (X < 0 || Y < 0 || X >= P().size || Y >= P().size) continue; if (!P().grid[Y * MW + X] && !isDepo(0, X, Y)) { sel = 'store'; tileClick(Y * MW + X); sel = null; outs.push([X, Y]) } }
  for (const o of outs) T.beam(a[0], a[1], o[0], o[1]);
  g.fill = 'order'; g.buf = 12; const st = outs.map(o => T.at(o[0], o[1])); st.forEach(s => s.st = 0); window.__SC.v35.reindex(); window.__SC.v35.pulse();
  return { beams: S.beams.filter(b => b.f === g.id).length, got: st.map(s => +(s.st || 0).toFixed(2)), left: +g.buf.toFixed(2) } });
check('Splitter "fill in order" fills the first beam first', sp.beams === 2 && sp.got[0] === 10 && sp.got[1] === 2, JSON.stringify(sp));
// --- feeding: a Research Lab on Luna takes Lunar Quartz and makes +25%; a Hydro Farm on Luna can't be fed ---
const fd = await E(() => {
  const free = () => { for (let Y = 0; Y < P().size; Y++) for (let X = 0; X < P().size; X++) if (!P().grid[Y * MW + X] && !isDepo(0, X, Y)) return [X, Y] };
  const st = []; each((g, pi, i) => { if (pi === 0 && g.t === 'store') st.push(i) });
  const s0 = st[0], [sx, sy] = tileXY(s0);
  const spot = (() => { for (let r = 1; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = sx + dx, Y = sy + dy; if (X < 0 || Y < 0 || X >= P().size || Y >= P().size) continue; if (!P().grid[Y * MW + X] && !isDepo(0, X, Y)) return [X, Y] } })();
  sel = 'lab'; tileClick(spot[1] * MW + spot[0]); sel = null;
  const sp2 = free(); sel = 'farm'; tileClick(sp2[1] * MW + sp2[0]); sel = null;
  P().grid[s0].st = 80; P().grid[s0].l = 3;
  S.beams = S.beams.filter(b => b.f !== P().grid[s0].id);
  const linked = T.beam(sx, sy, spot[0], spot[1]);
  const farmMsg = (() => { beamStart(s0); tileClick(sp2[1] * MW + sp2[0]); const t = T.lastToast(); beamCancel(); return t })();
  const rs0 = S.rs; T.run(3.2); const lab = T.at(spot[0], spot[1]); const fed = lab._fed;
  const rs1 = S.rs; T.run(10); const rsFed = S.rs - rs1;
  lab.feed = 0; S.beams = S.beams.filter(b => b.t !== lab.id); T.run(.2); const rs2 = S.rs; T.run(10); const rsPlain = S.rs - rs2;
  return { linked, fed, ratio: rsFed / rsPlain, farmMsg } });
check('Storage -> Research Lab beam; the Lab is fed', fd.linked && fd.fed, JSON.stringify({ linked: fd.linked, fed: fd.fed }));
check('A fed Lab makes about +25% research', Math.abs(fd.ratio - 1.25) < .03, 'ratio ' + fd.ratio.toFixed(3));
check('A Hydro Farm on Luna is refused with the reason', /Bio-Spores/.test(fd.farmMsg) && /Gaia/.test(fd.farmMsg), fd.farmMsg);
// --- energy: each beam costs 0.5 ---
const en = await E(() => { const c1 = calc(); const n = S.beams.length; const keep = S.beams; S.beams = []; const c0 = calc(); S.beams = keep; return { d: c1.enC - c0.enC, n } });
check('Beams cost 0.5 energy each', Math.abs(en.d - en.n * .5) < 1e-9, JSON.stringify(en));
// --- Mars: Rare Metal Drill on a deposit -> Storage; a Cargo Port ships it home ---
const mars = await E(() => {
  S.pl[1].col = true; S.cur = 1; renderAll(); paused = true;
  const L = T.deps(); if (!L.length) return { err: 'no deposit' };
  const [dx, dy] = L[0]; sel = 'rmx'; tileClick(dy * MW + dx); sel = null; const ok = !!T.at(dx, dy);
  const s = (() => { for (let r = 1; r <= 3; r++) for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const X = dx + xx, Y = dy + yy; if (X < 0 || Y < 0 || X >= P().size || Y >= P().size) continue; if (!P().grid[Y * MW + X] && !isDepo(1, X, Y)) return [X, Y] } })();
  sel = 'store'; tileClick(s[1] * MW + s[0]); sel = null; T.beam(dx, dy, s[0], s[1]);
  const rm0 = S.rm; T.run(60); const stored = T.at(s[0], s[1]).st, rm1 = S.rm;
  const c = (() => { for (let Y = 0; Y < P().size; Y++) for (let X = 0; X < P().size; X++) if (!P().grid[Y * MW + X] && !isDepo(1, X, Y)) return [X, Y] })();
  sel = 'cargo'; tileClick(c[1] * MW + c[0]); sel = null; T.run(20); const rm2 = S.rm;
  return { ok, stored: +stored.toFixed(1), noShipWithoutPort: rm1 === rm0, shipped: +(rm2 - rm1).toFixed(1), left: +T.at(s[0], s[1]).st.toFixed(1) } });
check('Rare Metal Drill on a Mars deposit fills Storage; a Cargo Port ships it home', mars.ok && mars.stored > 20 && mars.noShipWithoutPort && mars.shipped > 10, JSON.stringify(mars));
// --- save format 2 round trip ---
const saved = await E(() => { S.cur = 0; save(); const j = JSON.parse(localStorage.getItem('starcolony_save')); return { v: j.v, beams: j.beams.length, under: JSON.stringify(j).includes('"_'), st: j.pl[0].grid.filter(g => g && g.t === 'store').map(g => +(g.st || 0).toFixed(1)) } });
check('Save is format 3, keeps beams and Storage, no working fields', saved.v === 3 && saved.beams > 0 && !saved.under, JSON.stringify(saved));
await p.reload(); await p.waitForTimeout(600);
const re = await E(() => { const s = load(); return { v: s.v, beams: s.beams.length, st: s.pl[0].grid.filter(g => g && g.t === 'store').map(g => +(g.st || 0).toFixed(1)), cont: document.getElementById('bStart').textContent } });
check('After a reload the colony loads with its beams and Storage', re.v === 3 && re.beams === saved.beams && JSON.stringify(re.st) === JSON.stringify(saved.st), JSON.stringify(re));
check('No page errors', p.errs.length === 0, p.errs.join(' | '));
await ctx.close(); await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
