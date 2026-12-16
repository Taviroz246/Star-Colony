// Old saves load cleanly (Stage 7). Makes two realistic saves with the OLD game code, then loads them in this build:
//  - a full 3.1 save (made by the main branch: 6 worlds colonized and built up, megaprojects, Star Rank, a won game)
//    -> archived to starcolony_save_31, a fresh 3.5 game starts, the archive is exportable, no page errors
//  - a mid-3.5 save from Stage 6 (save format 2, 20-wide map; the Metropolis dev start, played a while)
//    -> migrated to the 40-wide map, the format-2 backup kept, every building, beam and resource kept, goals in place,
//       plays 2 minutes of game time without errors
// Usage: node oldsaves.mjs <gameDir> <outDir> <dir of main checkout> <dir of v3.5-stage6 checkout>
import { serve, browser, open } from './s2lib.mjs';
const [root, out, old31, old6] = process.argv.slice(2); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// ---- 1. make the saves with the old code ----
async function makeSave(dir, fn) { const { srv, url } = await serve(dir); const { ctx, p } = await open(b, url, 'pc');
  await p.waitForTimeout(800); const s = await p.evaluate(fn); const errs = p.errs.slice(); await ctx.close(); srv.close(); return [s, errs] }
const [s31, e31] = await makeSave(old31, () => { const s = newState(); Object.assign(s, { cr: 4.2e6, mi: 3.1e5, fo: 9e4, ox: 8e4, rs: 2e5, rm: 5e4, ice: 4e4, mag: 3e4, he: 2e4, bio: 1e4, pop: 2400, stage: 6, t: 3.6e5, won: true, rank: 4, seen: '3.1.2' });
  const T = Object.keys(B); let n = 0;
  s.pl.forEach((p, pi) => { p.col = true; p.size = Math.max(p.size || 8, 12); p.scan = 'rich'; for (let i = 0; i < p.size * p.size; i++) { const x = i % 20, y = Math.floor(i / 20); if (x >= p.size || y >= p.size || p.grid[i]) continue; if ((i * 13 + pi) % 10 < 7) { const t = T[(i * 7 + pi * 3) % T.length]; p.grid[i] = { t, l: 1 + (i % 3), dis: 0 }; n++ } } });
  if (typeof MEGA !== 'undefined') for (const m of MEGA) s.mega[m.id] = m.st ? m.st.length : 1;
  window.__SC.S = s; S = s; save(); return { json: localStorage.getItem('starcolony_save'), n } });
check('make', `3.1 save made by the main-branch code (${s31.n} buildings, ${(s31.json.length / 1024).toFixed(0)} KB)`, s31.json && s31.n > 300 && !e31.length, e31.join('|'));
const [s6, e6] = await makeSave(old6, async () => { const s = devMetropolis(); reindex(); s.when = Date.now(); s.v = SAVE_V; window.__SC.S = s; S = s;
  paused = true; for (let k = 0; k < 1200; k++) tick(.1); save(); const L = localStorage.getItem('starcolony_save');
  const j = JSON.parse(L); let nb = 0; j.pl.forEach(p => p.grid.forEach(g => { if (g) nb++ }));
  const res = {}; for (const k of ['cr', 'mi', 'lq', 'rm', 'glass', 'alloy', 'circ']) res[k] = Math.floor(j[k] || 0);
  return { json: L, nb, beams: j.beams.length, stage: j.stage, goal: GOALS[j.mis] && GOALS[j.mis][0], res, v: j.v } });
check('make', `Mid-3.5 save made by the Stage 6 code (format ${s6.v}, stage ${s6.stage}, ${s6.nb} buildings, ${s6.beams} beams, goal "${s6.goal}")`, s6.json && s6.v === 2 && s6.nb > 30 && s6.beams > 3 && !e6.length, e6.join('|'));
// ---- 2. load them in this build ----
const { srv, url } = await serve(root);
for (const dev of ['phone', 'pc']) {
  // 3.1
  { const { ctx, p } = await open(b, url, dev, { before: `if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.clear();localStorage.setItem('starcolony_save',${JSON.stringify(s31.json)})}` });
    const E = (f, a) => p.evaluate(f, a); await p.waitForTimeout(600);
    const a = await E(() => ({ arch: !!localStorage.getItem('starcolony_save_31'), same: localStorage.getItem('starcolony_save_31'), v: S.v, t: S.t, stage: S.stage, newShown: getComputedStyle(document.getElementById('bNew')).display !== 'none' }));
    check(dev, '3.1 save: archived whole (starcolony_save_31), this build starts a fresh 3.5 game', a.arch && a.same === s31.json && a.t < 1 && a.stage === 0 && !a.newShown, JSON.stringify({ ...a, same: a.same === s31.json }));
    await E(() => { S.music = false; S.sfx = false; window.__intro.t = 10; window.__SC.tutGap = 0; document.getElementById('bStart').click() }); await p.waitForTimeout(1500);
    const m = await E(() => { const b = document.querySelector('#modal [data-close],#modal .btn.g,#wnOk'); b && b.click(); return 1 }); await p.waitForTimeout(800);
    await E(() => { closeModal && closeModal(); document.getElementById('bMenu').click() }); await p.waitForTimeout(400);
    const ex = await E(() => { const b = [...document.querySelectorAll('#modal button, #modal .btn')].find(e => /3\.1/.test(e.textContent)); if (!b) return { menu: false }; b.click(); return { menu: true } }); await p.waitForTimeout(400);
    const ex2 = await E(() => ({ txt: document.getElementById('modal').innerText.slice(0, 200), dl: !!document.querySelector('#modal [id*="31"], #modal [data-a31]') || /Download|Export|Copy/.test(document.getElementById('modal').innerText) }));
    check(dev, '…Menu → 3.1 archive is there and offers the old save', ex.menu && ex2.dl, JSON.stringify(ex2).slice(0, 200));
    await p.screenshot({ path: `${out}/${dev}-31-archive.png` });
    check(dev, '…no page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
    await ctx.close(); }
  // mid-3.5
  { const { ctx, p } = await open(b, url, dev, { before: `if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.clear();localStorage.setItem('starcolony_save',${JSON.stringify(s6.json)})}` });
    const E = (f, a) => p.evaluate(f, a); await p.waitForTimeout(600);
    const a = await E(want => { let nb = 0; S.pl.forEach(p => p.grid.forEach(g => { if (g) nb++ })); const res = {}; for (const k of Object.keys(want.res)) res[k] = Math.floor(S[k] || 0);
      reindex(); const lost = S.beams.filter(b => !IX[b.f] || !IX[b.t]).length;
      return { v: S.v, size: S.pl[0].grid.length, nb, beams: S.beams.length, lost, stage: S.stage, goal: GOALS[S.mis] && GOALS[S.mis][0], gv: S.gv, res, bak: !!localStorage.getItem('starcolony_save_v2map'), msil: S.msil, pb: S.pb } }, s6);
    check(dev, 'Mid-3.5 save (format 2) moves to the 40-wide map with every building, beam and resource; the format-2 backup is kept', a.v === 3 && a.size === 1600 && a.nb === s6.nb && a.beams === s6.beams && !a.lost && a.stage === s6.stage && JSON.stringify(a.res) === JSON.stringify(s6.res) && a.bak, JSON.stringify(a));
    check(dev, '…its goal is kept (goal list 5), new fields have safe defaults (rare minerals 0, no boosts)', a.goal === s6.goal && a.gv === 5 && a.msil === 0 && Array.isArray(a.pb) && a.pb.every(v => !v), JSON.stringify({ goal: a.goal, want: s6.goal, gv: a.gv, msil: a.msil, pb: a.pb }));
    await E(() => { S.music = false; S.sfx = false; window.__intro.t = 10; window.__SC.tutGap = 0; document.getElementById('bStart').click() }); await p.waitForTimeout(1500);
    await E(() => { const b = document.querySelector('#wnOk'); b && b.click() }); await p.waitForTimeout(600); await E(() => { closeModal() });
    const r = await E(() => { paused = true; const c0 = S.cr; for (let k = 0; k < 1200; k++) tick(.1); paused = false; renderAll(); let nb = 0; S.pl.forEach(p => p.grid.forEach(g => { if (g) nb++ })); const lost = S.beams.filter(b => !IX[b.f] || !IX[b.t]).length, flow = S.beams.filter(b => b._f || b.flow || b.r).length; return { cr: S.cr > c0, nb, beams: S.beams.length, lost, fo: S.rates.fo, short: !!S._short } });
    await p.waitForTimeout(1000);
    check(dev, '…plays 2 minutes of game time: credits grow, nothing lost, no page errors', r.cr && r.nb === s6.nb && r.beams === s6.beams && !r.lost && p.errs.length === 0, JSON.stringify(r) + p.errs.slice(0, 3).join(' | '));
    await p.screenshot({ path: `${out}/${dev}-35mid.png` });
    await ctx.close(); }
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
