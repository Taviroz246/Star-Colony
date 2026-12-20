// Stage 6b part 4: the Merger and beam tiers (costs in credits + the planet's own crystal), the too-weak warning,
// the away report lines and guides; plus the planet card fix (boost at the top, a badge when one is affordable).
// Usage: DEVS=phone,pc,hd,short node s23beam.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// Settlement, Luna 12x12; Mars too (its crystal for costs)
const SETUP = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 2, cr: 1e5, mi: 1e4, rs: 1e4, fo: 1e4, ox: 1e4, music: false, sfx: false, nextEv: 1e9, vNext: 1e9, pop: 30 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); for (const k of ['merger', 'btier']) s.tut[k] = 0;
  for (const pi of [0, 1]) { const p = s.pl[pi]; p.col = true; p.size = 12; p.grid[START] = { t: 'hab', l: 1, dis: 0 } }
  for (let x = 0; x < 6; x++) s.pl[0].grid[11 * MW + x] = { t: 'solar', l: 3, dis: 0 };   // plenty of energy
  window.__SC.S = s };
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y) };
  const tapSel = async q => { const r = await E(q => { const e = document.querySelector(q); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, q); await tap(r.x, r.y) };
  const tapTile = async i => { const r = await E(i => { const q = tileRect(i); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, i); await tap(r.x, r.y) };
  const tuts = new Set(); const tutDone = async () => { const id = await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id); if (id) { tuts.add(id); await E(() => tutClose(true)); await p.waitForTimeout(150) } return id };
  await startWith(p, SETUP);
  await E(() => { S.cur = 0; renderAll() });
  // ---- the planet card fix: the boost at the top, shown without scrolling; a badge while one is affordable ----
  const pb = await E(async () => { const st = () => !!document.querySelector('#planets .pl[data-p="0"] .pbb'); const a = st(); S.msil = 50; renderRes(); const b = st();
    planetInfo(0); await new Promise(r => setTimeout(r, 200)); const btn = document.getElementById('pbBuy'), r = btn.getBoundingClientRect(), box = document.getElementById('mbox'), first = box.querySelector('.sec').textContent;
    const vis = r.bottom <= innerHeight && r.top >= 0 && box.scrollTop === 0; closeModal(); S.msil = 30; renderRes(); const c = st(); S.msil = 0; renderRes(); return { a, b, c, vis, first, ready: btn.classList.contains('ready') } });
  check(dev, 'Planet card: the rare mineral and boost come first and the Boost button shows without scrolling; a ▲ badge on the planet tab only while a level is affordable', !pb.a && pb.b && !pb.c && pb.vis && pb.first === 'Rare mineral' && pb.ready, JSON.stringify(pb));
  // ---- the Merger in the build bar: Settlement, credits + the planet's crystal ----
  const mc = await E(() => ({ st: B.merge.st, split: B.split.st, luna: JSON.stringify(costOf('merge', 0)), mars: JSON.stringify(costOf('merge', 1)), card: !!document.querySelector('#build [data-t="merge"]'), cardTxt: document.querySelector('#build [data-t="merge"] .c').textContent }));
  check(dev, 'Merger: unlocked at Settlement with the Splitter; costs credits, minerals and the planet\'s own crystal (Lunar Quartz on Luna, Rare Metals on Mars)', mc.st === 2 && mc.split === 2 && /"lq":20/.test(mc.luna) && /"rm":20/.test(mc.mars) && !/msil|garn/.test(mc.luna + mc.mars) && mc.card, JSON.stringify(mc));
  // build it by tapping: four Storages around it (the inputs), one Storage 5 tiles away (the output)
  const L = await E(() => { const o = (x, y) => y * MW + x; return { m: o(5, 5), ins: [o(3, 5), o(7, 5), o(5, 3), o(5, 7)], extra: o(3, 3), outT: o(10, 5) } });
  await E(() => { S.lq = 0; const p0 = S.pl[0]; for (const i of [(5) * MW + 3, 5 * MW + 7, 3 * MW + 5, 7 * MW + 5, 3 * MW + 3]) p0.grid[i] = { t: 'store', l: 1, dis: 0, st: 100 }; p0.grid[5 * MW + 10] = { t: 'store', l: 3, dis: 0, st: 0 }; reindex(); lunaSync(); renderAll() });
  await tapSel('#build [data-t="merge"]'); await p.waitForTimeout(200); await tapTile(L.m); await p.waitForTimeout(300);
  const built = await E(i => { const g = P().grid[i]; sel = null; renderBuild(); return g && g.t }, L.m);
  check(dev, 'The Merger is built by tapping its card and a tile', built === 'merge', built);
  await p.waitForTimeout(2600); const t1 = await tutDone();
  check(dev, 'The "Mergers" guide appears after the first Merger', tuts.has('merger'), [...tuts].join());
  // beams in (4), the 5th refused; one out, a 2nd refused; range 6
  const rules = await E(L => { reindex(); const id = i => P().grid[i].id, m = id(L.m), r = { why: [] };
    const link = (a, t) => { beamStart(a); beamPick(t); return S.beams.some(b => b.f === id(a) && b.t === id(t)) };
    r.ins = L.ins.map(i => link(i, L.m)); document.getElementById('toast').innerHTML = ''; r.fifth = link(L.extra, L.m); r.why.push(document.getElementById('toast').textContent);
    r.out = link(L.m, L.outT); beamCancel(); const n0 = S.beams.length; beamStart(L.m); r.second = S.beams.length !== n0 || !!beamMode; beamCancel(); r.why.push(document.getElementById('toast').textContent);
    r.range = rangeOf(P().grid[L.m]); closeModal(); return r }, L);
  check(dev, 'A Merger takes up to 4 beams in (the 5th is refused), sends along one beam (a 2nd is refused), reaching 6 tiles', rules.ins.every(Boolean) && !rules.fifth && /up to 4 beams/.test(rules.why[0]) && rules.out && !rules.second && /1 of 1 beams|has 1 of 1/.test(rules.why[1]) && rules.range === 6, JSON.stringify(rules));
  // ---- too weak: 4 x 6 come in, a Basic beam carries 10 ----
  const fl = await E(L => { reindex(); const P0 = P(), m = P0.grid[L.m], t = P0.grid[L.outT]; for (let k = 0; k < 3; k++) pulse(); const a = t.st; pulse(); const per = t.st - a; mineTick(.01, 1, 1); probScan && probScan(); return { per, weak: m._weak, idle: m._idle, prob: m._prob, buf: m.buf } }, L);
  check(dev, 'More comes in (24 a pulse) than a Basic beam carries (10): the Merger is marked "too weak" with a badge', Math.abs(fl.per - 10) < .01 && fl.weak && /too weak/.test(fl.idle) && fl.prob === 'cry', JSON.stringify(fl));
  await E(i => { const [x, y] = tileXY(i); view.z = zoomSteps()[zoomSteps().length - 1]; view.cx = x * TS + TS * 2.5; view.cy = TOP + y * TS; clampView() }, L.m); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/b-${dev}-weak.png` });
  await p.waitForTimeout(2200); await tutDone();
  check(dev, 'The "Beam tiers" guide appears when a Merger\'s beam is too weak', tuts.has('btier'), [...tuts].join());
  // ---- upgrade the beam from the Merger's card: Upgrade → the beam window → Upgrade beam ----
  await E(() => { S.cr = 1e5; S.lq = 1000; lunaSync() });
  await E(i => openTile(i), L.m); await p.waitForTimeout(300);
  const card = await E(() => document.getElementById('mbox').textContent + (document.querySelector('[data-btier]') ? '[BTN]' : ''));
  check(dev, 'The Merger\'s card shows its beams in and out, and its beam\'s tier with an Upgrade button', /4 of 4 beams in · out: Basic, up to 3\.3\/s/.test(card) && /too weak/.test(card) && /Basic/.test(card) && /\[BTN\]/.test(card), card.slice(0, 300));
  await E(() => { modalAt = -1e9 }); await tapSel('[data-btier="0"]'); await p.waitForTimeout(300);
  const bw = await E(() => ({ t: document.getElementById('mbox').textContent, fits: (() => { const q = document.getElementById('bmUp'); return q && q.scrollWidth <= q.clientWidth + 1 })() }));
  check(dev, 'The beam window: tier, what it carries, the "too weak" note and "Upgrade beam · 600 credits, 40 Lunar Quartz"', /Beam tier · Basic/.test(bw.t) && /Reinforced: up to 6\.7\/s/.test(bw.t) && /Too weak/.test(bw.t) && /Upgrade beam · 600 40/.test(bw.t) && bw.fits, JSON.stringify(bw).slice(0, 400));
  await p.screenshot({ path: `${out}/b-${dev}-window.png` });
  const c0 = await E(() => ({ cr: S.cr, lq: S.lq }));
  await E(() => { modalAt = -1e9 }); await tapSel('#bmUp'); await p.waitForTimeout(300);
  const c1 = await E(L => ({ cr: S.cr, lq: S.lq, tier: outsOf(P().grid[L.m].id)[0].tier, t: document.getElementById('mbox').textContent }), L);
  check(dev, 'Upgrade beam: Reinforced, paid 600 credits and 40 Lunar Quartz; the window shows the next tier', c1.tier === 2 && Math.round(c0.cr - c1.cr) >= 600 && Math.round(c0.cr - c1.cr) < 620 && Math.round(c0.lq - c1.lq) === 40 && /Beam tier · Reinforced/.test(c1.t) && /Superconducting: up to 13\.3\/s/.test(c1.t), JSON.stringify({ c0, c1: { ...c1, t: c1.t.slice(0, 120) } }));
  const fl2 = await E(L => { const t = P().grid[L.outT]; t.st = 0; for (const i of L.ins) P().grid[i].st = 100; pulse(); pulse(); const a = t.st; pulse(); const per = t.st - a; return { per, weak: P().grid[L.m]._weak } }, L);
  check(dev, 'Reinforced carries 20 a pulse: still too weak for 24', Math.abs(fl2.per - 20) < .01 && fl2.weak, JSON.stringify(fl2));
  await E(() => { modalAt = -1e9 }); await tapSel('#bmUp'); await p.waitForTimeout(300);
  const fl3 = await E(L => { const t = P().grid[L.outT], m = P().grid[L.m]; t.st = 0; for (const i of L.ins) P().grid[i].st = 100; pulse(); pulse(); const a = t.st; pulse(); const per = t.st - a; pulse(); mineTick(.01, 1, 1); return { per, weak: m._weak, idle: m._idle, tier: outsOf(m.id)[0].tier, up: !!document.getElementById('bmUp'), t: document.getElementById('mbox').textContent.slice(0, 200) } }, L);
  check(dev, 'Superconducting (×4) carries all 24: no longer too weak; no further upgrade', fl3.tier === 3 && Math.abs(fl3.per - 24) < .01 && !fl3.weak && !/too weak/.test(fl3.idle) && !fl3.up && /Superconducting/.test(fl3.t), JSON.stringify(fl3));
  await E(() => closeModal()); await E(i => { const [x, y] = tileXY(i); view.cx = x * TS + TS * 2.5; view.cy = TOP + y * TS; clampView() }, L.m); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/b-${dev}-super.png` });
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  if (!once) { once = true;
    // tiers apply to every beam (a Storage sends 6 a pulse on Basic, 12 on Reinforced)
    const any = await E(() => { const p0 = P(); p0.grid[0] = { t: 'store', l: 1, dis: 0, st: 90 }; p0.grid[2] = { t: 'store', l: 3, dis: 0, st: 0 }; reindex(); S.beams.push({ f: p0.grid[0].id, t: p0.grid[2].id }); const bm = S.beams[S.beams.length - 1];
      pulse(); const a = p0.grid[2].st; bm.tier = 2; pulse(); const b2 = p0.grid[2].st - a; return { a, b2 } });
    check('all', 'Tiers work on any beam: a Storage sends 6 a pulse on Basic, 12 on Reinforced', Math.abs(any.a - 6) < .01 && Math.abs(any.b2 - 12) < .01, JSON.stringify(any));
    // Mars: the beam upgrade costs Rare Metals there
    const mars = await E(() => JSON.stringify(window.__SC.beams.tierCost({ tier: 1 }, 1)) + JSON.stringify(window.__SC.beams.tierCost({ tier: 2 }, 1)) + JSON.stringify(window.__SC.beams.tierCost({ tier: 3 }, 1)));
    check('all', 'On Mars a beam upgrade costs credits and Rare Metals (600 + 40, then 3,000 + 150)', mars === '{"cr":600,"rm":40}{"cr":3000,"rm":150}null', mars);
    // the problem badge's "Upgrade beam" button
    const pbtn = await E(() => { const p0 = P(); const m = Object.values(window.__SC.v35.IX).find(e => e.g.t === 'merge'); outsOf(m.g.id)[0].tier = 1; for (let k = 0; k < 3; k++) pulse(); mineTick(.01, 1, 1); openTile(m.i); const btn = document.querySelector('[data-pbup]'); if (!btn) return { btn: false }; modalAt = -1e9; btn.click(); return { btn: true, win: /Beam tier · Basic/.test(document.getElementById('mbox').textContent) } });
    check('all', 'The Merger\'s problem badge has an "Upgrade beam" button that opens the beam window', pbtn.btn && pbtn.win, JSON.stringify(pbtn));
    // away: what passed through Mergers, and what was lost at a too-weak beam
    const aw = await E(() => { closeModal(); reindex(); const p0 = P(), m = p0.grid[5 * MW + 5], si = 7 * MW + 5, ri = 8 * MW + 4; S.beams = S.beams.filter(b => !(b.f === p0.grid[si].id && b.t === m.id)); p0.grid[ri] = { t: 'relay', l: 1, dis: 0 }; reindex(); S.beams.push({ f: p0.grid[si].id, t: p0.grid[ri].id }, { f: p0.grid[ri].id, t: m.id }); for (const e of Object.values(window.__SC.v35.IX)) if (e.g.t === 'store' && e.pi === 0 && e.i !== 5 * MW + 10) e.g.st = 100; P().grid[5 * MW + 10].st = 0;
      const R = window.__SC.auto.offlineRun(1800); const rows = []; awayRows(R, (i, t, v) => rows.push(t + ' ' + String(v).replace(/<[^>]+>/g, ''))); return { merged: Math.round(R.merged), lost: Math.round(R.mgLost), rows } });
    check('all', 'While you were away: "Passed through Mergers" and "Lost at Mergers whose beam is too weak"', aw.merged > 50 && aw.lost > 0 && aw.rows.some(r => /Passed through Mergers/.test(r)) && aw.rows.some(r => /Lost at Mergers whose beam is too weak/.test(r)), JSON.stringify(aw));
    // saved; an old beam without a tier is Basic
    const sv = await E(() => { save(); const j = upgradeSave(JSON.parse(localStorage.getItem('starcolony_save'))); const t = j.beams.map(b => b.tier || 1); const old = { f: 1, t: 2 }; return { t, old: window.__SC.beams.tierCost(old, 0).cr } });
    check('all', 'Saved: each beam\'s tier; a beam from an older save is Basic', sv.t.includes(2) && sv.t.includes(1) && sv.old === 600, JSON.stringify(sv));
    // the cost change is written down
  }
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
