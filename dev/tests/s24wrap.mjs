// Stage 6b wrap-up: Layout mode can't move a building onto an unsearched wreck; the 6b goals in the chapters (and
// older goal lists moved to the new order); one guide at a time with a pause of play between them (a queue).
// Usage: DEVS=phone,pc,hd,short node s24wrap.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 4, cr: 1e6, mi: 1e5, rs: 1e5, fo: 1e4, ox: 1e4, music: false, sfx: false, nextEv: 1e9, vNext: 1e9, pop: 30 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.pl[0].col = true; s.pl[0].size = 12; s.pl[0].grid[START] = { t: 'hab', l: 1, dis: 0 }; window.__SC.S = s };
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y) };
  const tapTile = async i => { await E(i => { const [x, y] = tileXY(i); view.z = startScale(); view.cx = x * TS + TS / 2; view.cy = TOP + y * TS; clampView() }, i); await p.waitForTimeout(250); const r = await E(i => { const q = tileRect(i); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, i); await tap(r.x, r.y) };
  await startWith(p, SETUP);
  // ---- Layout: no moving onto an unsearched wreck ----
  const W = await E(() => { S.cur = 0; window.__SC.world.openWorld(0); renderAll(); const R = window.__SC.rare, f = R.finds(0).L.find(f => f.k === 'w' && f.r === 1); window.__SC.world.clearMist(0, f.x, f.y, 2);
    // a Solar Array in the core, as close to the wreck as possible
    let best = null, bd = 1e9; for (let i = 0; i < 1600; i++) { const [x, y] = tileXY(i); if (window.__SC.world.ringOf(x, y) !== 0 || P().grid[i] || isDepo(0, x, y)) continue; const d = Math.hypot(x - f.x, y - f.y); if (d < bd) { bd = d; best = i } }
    P().grid[best] = { t: 'solar', l: 1, dis: 0 }; reindex(); return { w: f.i, b: best } });
  await E(() => enterLayout()); await tapTile(W.b); await p.waitForTimeout(200); await E(() => { document.getElementById('toast').innerHTML = '' }); await tapTile(W.w); await p.waitForTimeout(300);
  const l1 = await E(W => ({ moved: !!P().grid[W.w], still: !!P().grid[W.b], t: document.getElementById('toast').textContent }), W);
  check(dev, 'Layout mode: moving a building onto an unsearched wreck is refused ("search it in Explore first")', !l1.moved && l1.still && /A wreck lies there: search it in Explore first/.test(l1.t), JSON.stringify(l1));
  await E(W => { window.__SC.rare.PF(0)[W.w] = 2 }, W); await tapTile(W.w); await p.waitForTimeout(300);
  const l2 = await E(W => ({ moved: !!P().grid[W.w], left: !P().grid[W.b] }), W);
  check(dev, 'Once the wreck is searched, Layout can move it there', l2.moved && l2.left, JSON.stringify(l2));
  await E(() => exitLayout(true));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  await ctx.close();
  if (!once) { once = true;
    const { ctx: c2, p: p2 } = await open(b, url, 'pc'); const E2 = (f, a) => p2.evaluate(f, a);
    await startWith(p2, SETUP);
    // ---- the 6b goals: where they sit, what they check, their chapter ----
    const g = await E2(() => { const at = n => GOALS.findIndex(m => m[0] === n), ch = window.__SC.ch;
      const names = ['Build a Merger', 'Upgrade a beam', 'Explore your first ring', 'Search a wreck', 'Buy a Planet Boost'];
      const inCh = n => { for (let c = 0; c < 5; c++) { const [a, z] = chRange(c); if (at(n) >= a && at(n) <= z) return c + 1 } return 0 };
      const S0 = S, t = newState(); S = t; const before = names.map(n => GOALS[at(n)][1]());
      t.pl[0].grid[0] = { t: 'merge', l: 1, dis: 0 }; t.net.btier = 1; t.exR1 = 1; t.wrecks = 1; t.pb[3] = 1; const after = names.map(n => GOALS[at(n)][1]()); S = S0;
      return { ch: names.map(inCh), order: names.map(at), relay: at('Build a Relay Tower and a Splitter'), star: at('Reach the Star City stage'), metro: at('Reach the Metropolis stage'), before, after, keys: [1, 2, 3].map(c => CHAPTERS[c].goals.filter(n => names.includes(n))), v: GOAL_V } });
    check('all', 'Goals: "Build a Merger" and "Upgrade a beam" in chapter 2 after the Relay/Splitter goal; "Explore your first ring" and "Search a wreck" open chapter 3 (Star City); "Buy a Planet Boost" opens chapter 4',
      g.ch.join() === '2,2,3,3,4' && g.order[0] === g.relay + 1 && g.order[1] === g.relay + 2 && g.order[2] === g.star + 1 && g.order[3] === g.star + 2 && g.order[4] === g.metro + 1 && g.v === 5, JSON.stringify(g));
    check('all', 'Each goal checks its feature (not done in a new game, done once it happens); chapter cards list them', g.before.every(v => !v) && g.after.every(Boolean) && g.keys[0].includes('Build a Merger') && g.keys[1].includes('Explore your first ring') && g.keys[2].includes('Buy a Planet Boost'), JSON.stringify(g));
    // a save on the version 4 goal list keeps its goal
    const mv = await E2(() => { const ch = window.__SC.ch, L4 = GOAL_ORDER4; const out = [];
      for (const n of ['Colonize Europa', 'Build a Refinery on Mars and make Alloy', 'Colonize Venus', 'Open the Warp Gate (Ignition)']) { const s = JSON.parse(saveJSON(S)); s.gv = 4; s.mis = L4.indexOf(n); const u = upgradeSave(s); out.push([n, GOALS[u.mis][0], u.gv]) } return out });
    check('all', 'Saves on the older goal list keep their current goal (and skip the new ones before it)', mv.every(([a, b, v]) => a === b && v === 5), JSON.stringify(mv));
    // the new goals before that place show as "skipped" (not ✓), in Goals and on the chapter card; one done later shows ✓
    const sk = await E2(() => { const s = JSON.parse(saveJSON(S)); s.gv = 4; s.mis = GOAL_ORDER4.indexOf('Colonize Venus'); delete s.gskip; s.exR1 = 0; s.wrecks = 0; s.pb = s.pb.map(() => 0); s.net.btier = 0;
      S.pl.forEach(p => p.grid.forEach((g, i) => { if (g && g.t === 'merge') p.grid[i] = null })); S = upgradeSave(s); reindex(); closeModal(); document.getElementById('bMis').click();
      const rows = [...document.querySelectorAll('#mbox .ml')], at = n => GOALS.findIndex(m => m[0] === n), row = n => rows[at(n)];
      const r = n => ({ k: row(n).querySelector('.k').textContent, skip: row(n).classList.contains('skip'), tag: /skipped/.test(row(n).textContent) });
      const a = { gskip: S.gskip.slice().sort().join(), merger: r('Build a Merger'), boost: r('Buy a Planet Boost'), relay: r('Build a Relay Tower and a Splitter') };
      closeModal(); window.__SC.ch.chCard(1, true); a.card = [...document.querySelectorAll('#mbox .chg > div')].map(d => d.textContent).find(t => /Merger/.test(t)); closeModal();
      // a Merger built later: done, so ✓
      P().grid[0] = { t: 'merge', l: 1, dis: 0 }; reindex(); document.getElementById('bMis').click(); const rows2 = [...document.querySelectorAll('#mbox .ml')]; a.later = rows2[at('Build a Merger')].querySelector('.k').textContent; closeModal(); P().grid[0] = null; reindex();
      // a new game skips nothing; a save already on list 5 (6b preview) gets its skips once
      a.fresh = newState().gskip.length + upgradeSave(newState()).gskip.length; const s5 = JSON.parse(saveJSON(S)); delete s5.gskip; a.v5 = upgradeSave(s5).gskip.length; return a });
    check('all', 'New goals before an older save\'s place show "skipped" (not ✓) in Goals and on the chapter card; done later they show ✓; a new game skips none',
      sk.gskip.split(',').length === 5 && sk.merger.skip && sk.merger.tag && sk.merger.k === '–' && sk.boost.skip && !sk.relay.skip && sk.relay.k === '✓' && /skipped/.test(sk.card || '') && sk.later === '✓' && sk.fresh === 0 && sk.v5 === 5, JSON.stringify(sk));
    // the first ring: explored once 90% of it is clear of mist
    const r1 = await E2(() => { const R = window.__SC.rare, w = window.__SC.world; S.cur = 0; window.__SC.world.openWorld(0); renderAll(); const a = R.ringCleared(0, 1);
      for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (w.ringOf(x, y) === 1) w.clearMist(0, x, y, 0); window.__SC.explore.enterExplore(); return { a, b: R.ringCleared(0, 1) } });
    await p2.waitForTimeout(1600);
    const r1b = await E2(() => ({ ex: S.exR1, done: GOALS[GOALS.findIndex(m => m[0] === 'Explore your first ring')][1]() }));
    check('all', '"Explore your first ring" completes once ring 1 is (90%) clear while exploring', !r1.a && r1.b && r1b.ex === 1 && r1b.done, JSON.stringify([r1, r1b]));
    await E2(() => window.__SC.explore.exitExplore(true));
    // Stage 7 performance: the decorations are drawn from one cached layer, redrawn when a tile changes
    const dc = await E2(() => { S.cur = 0; drawWorld(); const k0 = DC.key, c0 = DC.c; drawWorld(); const same = DC.key === k0;
      const p = P(); let i = -1; for (let j = 0; j < 1600; j++) { const [x, y] = tileXY(j); if (!p.grid[j] && isOpen(0, j) && !isVent(0, j) && !isDepo(0, x, y) && h01(5003 * 0 + lk(j)) < .2) { i = j; break } }
      const px = () => { const [x, y] = tileXY(i), d = DC.c.getContext('2d').getImageData(x * TS, y * TS, TS, TS).data; let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k]) n++; return n };
      const before = px(); p.grid[i] = { t: 'solar', l: 1, dis: 0 }; reindex(); drawWorld(); const after = px(), k1 = DC.key; delete p.grid[i]; reindex(); drawWorld(); return { same, redraw: k1 !== k0, before, after, back: px() } });
    check('all', 'Decorations come from a cached layer; building on a decorated tile redraws it without the decoration, removing it brings it back', dc.same && dc.redraw && dc.before > 0 && dc.after === 0 && dc.back === dc.before, JSON.stringify(dc));
    await c2.close();
    // ---- guides: one at a time, then a pause of play, the rest wait in a queue ----
    const { ctx: c3, p: p3 } = await open(b, url, 'pc'); const E3 = (f, a) => p3.evaluate(f, a);
    await startWith(p3, () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 4, cr: 1e6, mi: 1e5, music: false, sfx: false, nextEv: 1e9, vNext: 1e9 }); s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1]));
      s.pl[0].col = true; s.pl[0].size = 12; s.pl[0].grid[START] = { t: 'hab', l: 1, dis: 0 }; window.__SC.S = s });
    await E3(() => { delete window.__SC.tutGap; window.__SC.tutSysGap = 40; for (const k of ['merger', 'disaster', 'rareDep']) S.tut[k] = 0; S._rdep = 1; S._dz = { k: 'meteor', pi: 0, c: START, tiles: [START], at: S.t + 1e5 }; P().grid[2] = { t: 'merge', l: 1, dis: 0 }; reindex(); renderRes() });
    await p3.waitForTimeout(2600);
    const q1 = await E3(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, q: window.__SC.v35.tutQ.join(), boxes: document.querySelectorAll('#tutBox').length }));
    // finish it: the next one waits for 20 s of play
    await E3(() => { tutClose(true) }); await p3.waitForTimeout(3000);
    const q2 = await E3(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, q: window.__SC.v35.tutQ.join(), play: window.__SC.v35.tutPlay }));
    // paused time doesn't count
    await E3(() => { paused = true }); await p3.waitForTimeout(3000); const q3 = await E3(() => ({ play: window.__SC.v35.tutPlay, id: window.__SC.v35.tut && window.__SC.v35.tut.id })); await E3(() => { paused = false });
    for (let k = 0; k < 60; k++) { await p3.waitForTimeout(500); if (await E3(() => !!window.__SC.v35.tut)) break }
    const q4 = await E3(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, play: window.__SC.v35.tutPlay, q: window.__SC.v35.tutQ.join() }));
    check('all', 'Three guides due at once: one shows, the other two wait in the queue in order', !!q1.id && q1.boxes === 1 && q1.q.split(',').length === 3, JSON.stringify(q1));
    check('all', 'After a guide closes, the next waits: nothing for a few seconds, and paused time doesn\'t count', !q2.id && !q3.id && Math.abs(q3.play - q2.play) < .6, JSON.stringify([q2, q3]));
    check('all', `The next guide in the queue shows after about ${20} s of play`, !!q4.id && q4.id !== q1.id && q4.play - q2.play > 14, JSON.stringify(q4));
    // the last one (Mergers, a new system) waits the longer gap (40 s here, 3 minutes in the game), the urgent ones only 20 s
    const urgent = new Set(['rareDep', 'disaster']); await E3(() => { tutClose(true) }); const t0 = await E3(() => window.__SC.v35.tutPlay);
    await p3.waitForTimeout(26000); const q5 = await E3(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, play: window.__SC.v35.tutPlay, q: window.__SC.v35.tutQ.join() }));
    for (let k = 0; k < 50; k++) { await p3.waitForTimeout(500); if (await E3(() => !!window.__SC.v35.tut)) break } const q6 = await E3(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, play: window.__SC.v35.tutPlay }));
    check('all', 'Urgent guides (disaster warning, rare deposit) come first, 20 s apart; the new-system guide (Mergers) waits the longer gap', urgent.has(q1.id) && urgent.has(q4.id) && !q5.id && q6.id === 'merger' && q6.play - t0 > 36, JSON.stringify({ q1: q1.id, q4: q4.id, q5, q6, t0 }));
    check('all', 'No page errors (guides)', p3.errs.length === 0, p3.errs.slice(0, 3).join(' | '));
    await c3.close();
  }
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
