// Stage 7 performance: a full 40x40 Luna at phone size (390x844, 3x) with everything running: the open-world dev start
// (finds, rare deposits, Merger, tier 2/3 beams), the map filled with buildings, more Mergers and upgraded beams, part of
// the mist still on, the astronaut walking in Explore. Measures draw, tick and worldTick per frame and the real frame
// interval, without and with 4x CPU throttling (a rough mid-range phone). Usage: node perf7.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser();
const { ctx, p } = await open(b, url, process.env.DEV || 'phone'); const E = (f, a) => p.evaluate(f, a);
await startWith(p, () => { const s = devOpen(); reindex(); s.music = false; s.sfx = false; s.nextEv = 1e9; s.vNext = 1e9; window.__SC.S = s });
const setup = await E(() => { S.cur = 0; const p = S.pl[0], X = window.__SC.world, R = window.__SC.rare; let n = 0;
  // mist: rings 3-4 still covered except some patches, so the mist edge is drawn
  for (let y = 0; y < 40; y += 4) for (let x = 0; x < 40; x += 4) X.clearMist(0, x, y, 1);
  // fill the open ground with buildings (skip finds, deposits and vents)
  const T2 = ['hab', 'solar', 'farm', 'lab', 'oxy', 'store', 'relay'];
  for (let i = 0; i < 1600; i++) { const [x, y] = tileXY(i); if (p.grid[i] || isVent(0, i) || isDepo(0, x, y) || R.findAt(0, x, y) || X.fogged(0, x, y)) continue; if ((i * 7) % 10 < 6) { p.grid[i] = { t: T2[i % 7], l: 1 + i % 3, dis: 0 }; n++ } }
  reindex();
  // beams: each Storage -> a nearby relay or Storage, every third beam Reinforced, every fifth Superconducting; 6 more Mergers
  const ids = []; p.grid.forEach((g, i) => { if (g && (g.t === 'store' || g.t === 'relay')) ids.push(i) });
  let nb = 0; for (let k = 0; k + 1 < ids.length && nb < 160; k += 2) { const a = ids[k], c = ids[k + 1]; if (tdist(a, c) > 5) continue; S.beams.push({ f: p.grid[a].id, t: p.grid[c].id, tier: nb % 5 === 0 ? 3 : nb % 3 === 0 ? 2 : 1 }); nb++ }
  let nm = 0; for (let k = 0; k < ids.length && nm < 6; k += 9) { const i = ids[k]; p.grid[i] = { t: 'merge', l: 1, dis: 0 }; nm++ } reindex();
  S.beams = S.beams.filter(b => { return IX[b.f] && IX[b.t] });
  let mg = 0, t2 = 0, t3 = 0; p.grid.forEach(g => { if (g && g.t === 'merge') mg++ }); S.beams.forEach(b => { if (b.tier === 2) t2++; if (b.tier === 3) t3++ });
  return { buildings: p.grid.filter(Boolean).length, added: n, beams: S.beams.length, t2, t3, mergers: mg } });
console.log('setup', JSON.stringify(setup));
const cdp = await ctx.newCDPSession(p);
const res = {};
for (const thr of [1, 4]) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: thr });
  for (const mode of ['build, whole map', 'build, default zoom', 'explore, walking']) {
    const r = await E(async mode => { paused = false; const X = window.__SC.explore;
      if (mode.startsWith('explore')) { if (!X.exploring) X.enterExplore(); } else if (X.exploring) X.exitExplore(true);
      view.ready = false; renderAll(); view.z = mode.includes('whole') ? zoomSteps()[0] : startScale(); clampView();
      // the astronaut walks back and forth across the map
      let leg = 0; const walk = () => { const A = X.AST; if (!A || A.path && A.path.length) return; const tgt = leg++ % 2 ? [8, 20] : [32, 20]; X.walkTo(tgt[0], tgt[1]) };
      // time the real frames, and inside them draw / tick / worldTick
      const D = [], T = [], W = [], F = []; const _d = drawWorld, _w = worldTick, _t = tick;
      drawWorld = function () { const t = performance.now(); const r = _d.apply(this, arguments); D.push(performance.now() - t); return r };
      worldTick = function () { const t = performance.now(); const r = _w.apply(this, arguments); W.push(performance.now() - t); return r };
      tick = function () { const t = performance.now(); const r = _t.apply(this, arguments); T.push(performance.now() - t); return r };
      await new Promise(ok => { let last = performance.now(), end = last + 4000; (function fr(now) { F.push(now - last); last = now; if (mode.startsWith('explore')) walk(); if (now < end) requestAnimationFrame(fr); else ok() })(last) });
      drawWorld = _d; worldTick = _w; tick = _t;
      const st = a => { a = a.slice(5).sort((x, y) => x - y); if (!a.length) return null; const m = a.reduce((s, v) => s + v, 0) / a.length; return { avg: +m.toFixed(2), p95: +a[Math.floor(a.length * .95)].toFixed(2), max: +a[a.length - 1].toFixed(2) } };
      return { frame: st(F), draw: st(D), tick: st(T), world: st(W), fps: +(1000 / (F.slice(5).reduce((s, v) => s + v, 0) / (F.length - 5))).toFixed(1), drawsPerFrame: +(D.length / F.length).toFixed(2), exploring: X.exploring } }, mode);
    res[`${thr}x ${mode}`] = r; console.log(`${thr}x CPU`, mode.padEnd(22), JSON.stringify(r));
    if (thr === 1) await p.screenshot({ path: `${out}/perf-${mode.replace(/[ ,]+/g, '-')}.png` });
  }
}
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
console.log('page errors', p.errs.length, p.errs.slice(0, 3).join(' | '));
await ctx.close(); await b.close(); srv.close();
