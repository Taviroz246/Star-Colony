// Part 2B test: problem badges on buildings (appear on the right buildings, disappear when fixed), tap a badge ->
// explanation + fix that selects the right building, building body still tappable, placement hint. Screenshots.
// Usage: DEVS=phone,pc node s2b.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'phone,pc').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  // Luna 8x8: one solar (5 energy), consumers that need 9 -> short; homes; an unlinked extractor
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 5000; s.mi = 500; s.pop = 30; s.stage = 1;
    s.tut = { extractor: 1, beam: 1 }; s.pl[0].size = 8; s.fo = s.ox = 500; const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0 }, e));
    g.fill(null); put(1, 1, 'solar'); put(2, 1, 'hab', { l: 2 }); put(3, 1, 'hab'); put(1, 3, 'lab'); put(2, 3, 'oxy'); put(3, 3, 'farm'); put(1, 5, 'mine'); put(5, 5, 'ext'); put(6, 2, 'lab');
    window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  const run = sec => E(s => { for (let k = 0; k < s * 10; k++) tick(.1) }, sec);
  const state = () => E(() => { const L = {}; each((g, pi, i) => { if (g._prob) (L[g._prob] = L[g._prob] || []).push(g.t) }); return { L, newest: { ...window.__SC.prob.probNewest } } });
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(350) };
  const badgeScreen = id => E(id => { const h = window.__SC.prob.probHits.find(q => q[3] === id); if (!h) return null; const r = wc.getBoundingClientRect(); return { x: r.left + (view.ox + h[0] * view.s) * r.width / wc.width, y: r.top + (view.oy + h[1] * view.s) * r.height / wc.height } }, id);
  await E(() => { window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 4 * TS; view.cy = TOP + 3.5 * TS; clampView() });
  await run(.5); await p.waitForTimeout(600);
  // ---- energy short ----
  let s1 = await state();
  const enIds = await E(() => { const L = []; each(g => { if (g._prob === 'en') L.push({ t: g.t, id: g.id, dim: g._dim }) }); return L });
  check(dev, 'Energy short: every building that uses energy gets the badge and dims', enIds.length >= 8 && enIds.every(q => q.dim) && !(s1.L.en || []).includes('solar'), JSON.stringify(s1.L));
  const newest = s1.newest['0:en'], newestT = await E(id => window.__SC.v35.IX[id] && window.__SC.v35.IX[id].g.t, newest);
  check(dev, 'The newest affected building gets the big badge', newest === Math.max(...enIds.map(q => q.id)), `newest: ${newestT}`);
  const badges = await E(() => { const L = []; each(g => { if (g._badge) L.push(g.id) }); return { n: L.length, hits: window.__SC.prob.probHits.length } });
  check(dev, 'Only the 3 newest affected buildings show a badge (all 8 still dim)', badges.n === 3 && badges.hits === 3 && enIds.length >= 8, JSON.stringify(badges));
  const oldest = Math.min(...enIds.map(q => q.id));
  const ow = await E(id => { const e = window.__SC.v35.IX[id]; openTile(e.i); return /Short [0-9.]+ energy/.test(document.getElementById('mbox').textContent) && !!document.querySelector('[data-pfix]') }, oldest);
  check(dev, 'An affected building without a badge still explains the problem in its window', ow); await E(() => closeModal()); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/b-${dev}-energy.png` });
  // tap the badge -> explanation with a fix that selects a Solar Array
  const bp = await badgeScreen(newest); await tap(bp.x, bp.y);
  const win = await E(() => ({ open: document.getElementById('modal').style.display === 'flex', text: document.getElementById('mbox').textContent, fix: [...document.querySelectorAll('[data-pfix]')].map(b => b.dataset.pfix) }));
  check(dev, 'Tapping the badge explains it ("Short x energy") with a power fix', win.open && /Short [\d.]+ energy/.test(win.text) && win.fix.includes('solar'), JSON.stringify({ fix: win.fix, t: win.text.slice(0, 80) }));
  await p.screenshot({ path: `${out}/b-${dev}-energy-window.png` });
  await p.waitForTimeout(500); await E(() => document.querySelector('[data-pfix="solar"]').click()); await p.waitForTimeout(300);
  check(dev, 'The fix button selects Solar Array and closes the window', await E(() => sel === 'solar' && document.getElementById('modal').style.display !== 'flex'));
  await p.waitForTimeout(350); const hint = await E(() => { {const q=document.getElementById('bcQ');if(q&&!document.getElementById('bcard').classList.contains('open'))q.click()} const h = document.getElementById('bcard'); return { shown: h && h.style.display === 'block', text: h && h.textContent } });   // the docked card replaced the hint bar
  check(dev, 'Building card shows the Solar Array effect', hint.shown && /[+]5 energy/.test(hint.text), (hint.text || '').slice(0, 80));
  await p.screenshot({ path: `${out}/b-${dev}-placing-solar.png` });
  // build solar arrays until the energy is fine; badges go away
  await E(() => { for (const [x, y] of [[4, 1], [5, 1], [6, 1]]) { sel = 'solar'; tileClick(y * MW + x) } sel = null; renderBuild() }); await run(.3);
  s1 = await state();
  check(dev, 'With enough power the energy badges disappear', !s1.L.en, JSON.stringify(s1.L));
  // ---- placement hint warns before building ----
  const warn = await E(() => { P().grid[1 * MW + 5] = null; P().grid[1 * MW + 6] = null; tick(.1); S.stage = 2; renderBuild(); const ef1 = window.__SC.prob.effectOf('drill', 0); sel = 'drill'; return ef1 });
  await p.waitForTimeout(400);
  check(dev, 'Placement hint warns "short" before a Core Drill makes energy run out', warn.bad && /short/.test(warn.html), warn.html.replace(/<[^>]+>/g, ''));
  await p.waitForTimeout(350); const hb = await E(() => { {const q=document.getElementById('bcQ');if(q&&!document.getElementById('bcard').classList.contains('open'))q.click()} return !!document.querySelector('#bcard .bwarn') });
  check(dev, 'The card shows the warning', hb); await p.screenshot({ path: `${out}/b-${dev}-placing-warning.png` });
  await E(() => { sel = null; renderBuild(); sel = 'solar'; tileClick(1 * MW + 5); tileClick(1 * MW + 6); sel = null; renderBuild() });
  // ---- crystals stuck: the unlinked extractor fills up ----
  await run(25); s1 = await state();
  check(dev, 'A full, unlinked Extractor shows the crystal badge', (s1.L.cry || []).includes('ext'), JSON.stringify(s1.L));
  const exId = await E(() => P().grid[5 * MW + 5].id); const bx = await badgeScreen(exId); await tap(bx.x, bx.y);
  const exw = await E(() => ({ beam: !!document.querySelector('[data-pbeam]'), t: document.getElementById('mbox').textContent.slice(0, 120) }));
  check(dev, 'Its explanation offers Beam', exw.beam, exw.t); await p.screenshot({ path: `${out}/b-${dev}-crystal-window.png` });
  await p.waitForTimeout(500); await E(() => document.querySelector('[data-pbeam]').click()); await p.waitForTimeout(200);
  check(dev, 'Beam starts beam mode for that Extractor', await E(() => !!window.__SC.v35.beamMode)); await E(() => beamCancel());
  // ---- the building body stays tappable (badge does not steal the tap) ----
  const body = await E(() => { const q = tileRect(3 * MW + 1); return { x: q.left + q.width / 2, y: q.top + q.height * .7 } }); await tap(body.x, body.y);
  check(dev, 'Tapping the building body (not the badge) opens the building', await E(() => document.getElementById('modal').style.display === 'flex' && /Research Lab/.test(document.querySelector('#mbox h2').textContent) && openIdx === 3 * MW + 1));
  await E(() => closeModal());
  // ---- no workers ----
  await E(() => { S.pop = 3 }); await run(.3); s1 = await state();
  check(dev, 'Not enough workers: buildings with jobs get the worker badge', (s1.L.jobs || []).length >= 3, JSON.stringify(s1.L));
  const jw = await E(() => { let id; each(g => { if (g._prob === 'jobs' && g._badge) id = g.id }); window.__SC.prob.probWindow(id); return { t: document.getElementById('mbox').textContent, fix: [...document.querySelectorAll('[data-pfix]')].map(b => b.dataset.pfix) } });
  check(dev, 'Worker explanation offers homes', /jobs without workers/.test(jw.t) && jw.fix.includes('hab'), JSON.stringify(jw.fix)); await E(() => closeModal());
  await E(() => { S.pop = 30 }); await run(.3); s1 = await state();
  check(dev, 'With workers back the badge disappears', !s1.L.jobs, JSON.stringify(s1.L));
  // ---- food runs out: homes get the badge, colonists slow down ----
  await E(() => { P().grid[3 * MW + 3] = null; S.fo = 0 }); await run(.2); s1 = await state();
  const slow = await E(() => S._short);
  check(dev, 'Food out: homes get the food badge, colonists slow down', (s1.L.food || []).length === 2 && slow, JSON.stringify(s1.L));
  await p.screenshot({ path: `${out}/b-${dev}-food.png` });
  await E(() => { sel = 'farm'; tileClick(3 * MW + 3); sel = null; S.fo = 500 }); await run(.2); s1 = await state();
  check(dev, 'Food back: the badge disappears', !s1.L.food, JSON.stringify(s1.L));
  // ---- housing full ----
  await E(() => { const c = calc(); S.pop = c.cap }); await run(.2); s1 = await state();
  check(dev, 'Housing full: homes get the housing badge', (s1.L.house || []).length === 2, JSON.stringify(s1.L));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
