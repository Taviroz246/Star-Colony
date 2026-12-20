// CPU profile of the perf7 scene (whole map, 4x CPU): self time per function. Usage: MODE=whole|explore node prof7.mjs <gameDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser();
const { ctx, p } = await open(b, url, 'phone'); const E = (f, a) => p.evaluate(f, a);
await startWith(p, () => { const s = devOpen(); reindex(); s.music = false; s.sfx = false; s.nextEv = 1e9; s.vNext = 1e9; window.__SC.S = s });
await E(() => { S.cur = 0; const p = S.pl[0], X = window.__SC.world, R = window.__SC.rare;
  for (let y = 0; y < 40; y += 4) for (let x = 0; x < 40; x += 4) X.clearMist(0, x, y, 1);
  const T2 = ['hab', 'solar', 'farm', 'lab', 'oxy', 'store', 'relay'];
  for (let i = 0; i < 1600; i++) { const [x, y] = tileXY(i); if (p.grid[i] || isVent(0, i) || isDepo(0, x, y) || R.findAt(0, x, y) || X.fogged(0, x, y)) continue; if ((i * 7) % 10 < 6) p.grid[i] = { t: T2[i % 7], l: 1 + i % 3, dis: 0 } }
  reindex(); paused = false; if (location.search.includes('x')) { } view.ready = false; renderAll(); view.z = zoomSteps()[0]; clampView() });
if (process.env.MODE === 'explore') await E(() => { window.__SC.explore.enterExplore(); view.z = startScale(); clampView() });
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
await p.waitForTimeout(5000); const { profile } = await cdp.send('Profiler.stop');
const self = {}, dt = profile.timeDeltas, byId = Object.fromEntries(profile.nodes.map(n => [n.id, n])); let tot = 0;
profile.samples.forEach((id, k) => { const n = byId[id], f = n.callFrame, key = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`; self[key] = (self[key] || 0) + (dt[k] || 0); tot += dt[k] || 0 });
const par = {}; for (const n of profile.nodes) for (const c of n.children || []) par[c] = n.id;
const cal = {}; profile.samples.forEach((id, k) => { let n = byId[id]; const nm = n.callFrame.functionName; const T = (process.env.WHO || 'fillRect,R_,drawImage').split(','); const ln = n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1); if (!T.includes(nm) && !T.includes(ln)) return; let q = byId[par[id]]; const lnOf = q => q.callFrame.url.split('/').pop() + ':' + (q.callFrame.lineNumber + 1); while (q && (q.callFrame.functionName === 'R_' || q.callFrame.functionName === 'fillRect' || q.callFrame.functionName === 'each' || T.includes(lnOf(q)) || q.callFrame.functionName === 'forEach')) q = byId[par[q.id]]; const f = q ? q.callFrame : { functionName: '?', url: '', lineNumber: 0 }; const key = (nm||ln)+' <- '+`${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`; cal[key] = (cal[key] || 0) + (dt[k] || 0) });
Object.entries(cal).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log('  caller', (100 * v / tot).toFixed(1).padStart(5) + '%', k));
Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 22).forEach(([k, v]) => console.log((100 * v / tot).toFixed(1).padStart(5) + '%', k));
await ctx.close(); await b.close(); srv.close();
