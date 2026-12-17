// Stage 3 crafting test. Usage: DEVS=phone,pc,hd,short node s4craft.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 30000; s.mi = 3000; s.pop = 60; s.stage = 3;
  s.tut = { extractor: 1, beam: 1 }; s.pl[0].size = 8; const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0 }, e));
  g.fill(null); put(1, 1, 'reactor', { l: 3 }); put(2, 1, 'hab', { l: 3 }); put(3, 1, 'hab', { l: 3 }); put(1, 2, 'farm', { l: 2 }); put(2, 2, 'oxy', { l: 2 }); put(5, 5, 'ext', { l: 2 }); put(4, 4, 'store', { l: 2, st: 150 });
  window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  const run = sec => E(s => { for (let k = 0; k < s * 10; k++) { S.pop = 60; S.fo = S.ox = 999; tick(.1) } }, sec);
  await E(() => { paused = true });
  // ---- unlock ----
  const un = await E(() => { const a = !!document.querySelector('.bb[data-t="refin"]') && !!document.querySelector('.bb[data-t="fab"]'); S.stage = 2; renderBuild(); const lockedNow = !document.querySelector('.bb[data-t="refin"]'); S.stage = 3; renderBuild(); return { a, lockedNow } });
  check(dev, 'Refinery and Fabricator unlock at Star City', un.a && un.lockedNow, JSON.stringify(un));
  // ---- the Refinery guide appears ----
  await E(() => { paused = false; S.pl[1].col = true; S.tut.refinery = undefined; S.mis = GOALS.findIndex(g => /Refinery on Mars/.test(g[0])) }); await p.waitForTimeout(2400);
  check(dev, 'The Refinery guide appears (it starts by pointing at Mars)', await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id === 'refinery'));
  await E(() => { const b = document.getElementById('tutSkip'); b && b.click(); paused = true; S.tut.fabricator = 1; S.tut.disaster = 1; S.tut.shield = 1 });
  // ---- Refinery: placed, fed by beam, refines 2 -> 1 Glass ----
  const rf = await E(() => { sel = 'refin'; tileClick(4 * MW + 6); sel = null; renderBuild(); window.__SC.v35.reindex(); const ok = !!P().grid[4 * MW + 6]; tick(.1); return { ok, idle: P().grid[4 * MW + 6]._idle, prob: P().grid[4 * MW + 6]._prob } });
  check(dev, 'A Refinery with no crystals shows the crystal badge ("Needs Lunar Quartz by beam")', rf.ok && /Needs Lunar Quartz/.test(rf.idle) && rf.prob === 'cry', JSON.stringify(rf));
  const bm = await E(() => { beamStart(4 * MW + 4); tileClick(4 * MW + 6); return S.beams.length });
  check(dev, 'Storage -> Refinery beam is allowed', bm === 1);
  await run(30);
  const g1 = await E(() => ({ glass: +S.glass.toFixed(2), rate: +(P().grid[4 * MW + 6]._craft || 0).toFixed(3), prob: P().grid[4 * MW + 6]._prob }));
  check(dev, 'It refines Lunar Quartz into Glass for the colony (0.3/s at level 1)', g1.glass > 5 && Math.abs(g1.rate - .3) < .02 && !g1.prob, JSON.stringify(g1));
  await E(() => { window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 5 * TS; view.cy = TOP + 4 * TS; clampView(); renderRes(); paused = false }); await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/c3-${dev}-refinery.png` }); await E(() => { paused = true });
  const chips = await E(() => [...document.querySelectorAll('#uniq .u')].map(e => e.dataset.k));
  check(dev, 'Materials appear in the chips row under the top bar', chips.includes('glass'), JSON.stringify(chips));
  // ---- the window ----
  await E(() => openTile(4 * MW + 6)); await p.waitForTimeout(400);
  check(dev, 'Refinery window: recipe, waiting crystals, colony stock', await E(() => /Lunar Quartz → Glass \(2 → 1\)/.test(document.getElementById('mbox').textContent)));
  await E(() => closeModal()); await p.waitForTimeout(500);
  // ---- Titan: nothing to refine ----
  const ti = await E(() => { S.pl[4].col = true; S.cur = 4; renderAll(); paused = true; sel = 'refin'; tileClick(1 * MW + 1); const t = [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|'); const built = !!P().grid[1 * MW + 1]; sel = null; S.cur = 0; renderAll(); paused = true; return { built, t } });
  check(dev, 'A Refinery on Titan is refused ("Nothing to refine")', !ti.built && /Nothing to refine on Titan/.test(ti.t), ti.t.slice(0, 60));
  // ---- Fabricator: Circuits from Glass + Alloy; recipe switch; missing input badge ----
  const fb = await E(() => { S.alloy = 20; sel = 'fab'; tileClick(1 * MW + 5); sel = null; renderBuild(); const g = P().grid[1 * MW + 5]; const c0 = S.circ, gl0 = S.glass;
    for (let k = 0; k < 100; k++) { S.pop = 60; tick(.1) } return { circ: +(S.circ - c0).toFixed(2), rate: +(g._craft || 0).toFixed(3), alloyLeft: +S.alloy.toFixed(2) } });
  check(dev, 'Fabricator makes Circuits from Glass + Alloy (0.15/s at level 1)', fb.circ > 1 && Math.abs(fb.rate - .15) < .01 && fb.alloyLeft < 20, JSON.stringify(fb));
  await E(() => openTile(1 * MW + 5)); await p.waitForTimeout(500);
  const recs = await E(() => [...document.querySelectorAll('[data-rec]')].map(b => b.dataset.rec));
  check(dev, 'Fabricator window offers the three recipes', recs.join() === 'circ,hull,cryo', recs.join());
  await p.screenshot({ path: `${out}/c3-${dev}-fabricator.png` });
  await E(() => document.querySelector('[data-rec="cryo"]').click()); await p.waitForTimeout(200);
  const cr = await E(() => { closeModal(); const g = P().grid[1 * MW + 5]; S.cool = 0; tick(.1); return { rec: g.rec, idle: g._idle, prob: g._prob } });
  check(dev, 'Switch to Cryo Cores; without Coolant it shows the badge ("Needs Coolant and Glass")', cr.rec === 'cryo' && /Needs Coolant and Glass/.test(cr.idle) && cr.prob === 'cry', JSON.stringify(cr));
  // ---- parts in costs, Glass for level 3 upgrades ----
  const pc = await E(() => { const c = B.arc.cost; S.circ = 0; const can0 = canPay(c); S.circ = 10; const can1 = canPay(c); return { circ: c.circ, can0, can1, up: upCost(B.store, 2), up1: upCost(B.store, 1), gate: GATE_STAGES.reduce((a, s) => a + (s.pay.hull || 0), 0), gateB: B.gate.cost.hull || 0 } });
  check(dev, 'Big buildings need parts (Arcology: 8 Circuits); the Warp Gate\'s stages need Hull Plates (placing it doesn\'t)', pc.circ === 8 && !pc.can0 && pc.can1 && pc.gate === 350 && pc.gateB === 0, JSON.stringify(pc));
  check(dev, 'Storage level 3 also takes Glass (level 2 does not)', pc.up.glass > 0 && !pc.up1.glass, JSON.stringify({ up2: pc.up1, up3: pc.up }));
  // ---- old saves get the new fields ----
  const old = await E(() => { const j = JSON.parse(JSON.stringify(saveData())); for (const k of ['glass', 'alloy', 'cool', 'cer', 'circ', 'hull', 'cryo']) delete j[k]; const s = upgradeSave(j); return ['glass', 'circ', 'hull'].map(k => s[k]) });
  check(dev, 'A save without crafting fields gets zeros', old.every(v => v === 0), JSON.stringify(old));
  // ---- offline: the refinery keeps working while away (and the report says so) ----
  await E(() => { S.cur = 0; P().grid[1 * MW + 5].rec = 'circ'; S.alloy = 0; P().grid[4 * MW + 4].st = 200; save(); const j = JSON.parse(localStorage.getItem('starcolony_save')); j.when = Date.now() - 3600e3; localStorage.setItem('starcolony_save', JSON.stringify(j)); save = () => { } });
  await p.reload(); await p.waitForTimeout(800);
  const off = await E(() => { const R = window.__SC.auto.awayPending; return R && R.got.map(([k, v]) => [k, Math.round(v)]) });
  check(dev, 'An hour away: the report lists Glass made', off && off.some(([k, v]) => k === 'glass' && v > 50), JSON.stringify(off));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
