// Dev jump saves test. Usage: DEVS=phone,pc node s7dev.mjs <gameDir> <outDir>
import { serve, browser, open, startWith, DEV as DV } from './s2lib.mjs'; import fs from 'node:fs'; import path from 'node:path';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const begin = async p => { await p.waitForTimeout(500); await p.evaluate(() => { window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(1200); await p.evaluate(() => { const m = document.getElementById('modal'); if (m && !document.getElementById('mDev')) m.style.display = 'none' }) };
const menuDev = async p => { await p.evaluate(() => document.getElementById('bMenu').click()); await p.waitForTimeout(500); const has = await p.evaluate(() => !!document.getElementById('mDev')); if (has) { await p.evaluate(() => document.getElementById('mDev').click()); await p.waitForTimeout(500) } return has };
const LIVE = () => { const s = newState(); s.seen = window.GAME_VERSION; s.music = false; s.sfx = false; s.cr = 777; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, LIVE); await p.evaluate(() => { save() });
  const E = (f, a) => p.evaluate(f, a);
  // ---- Star City start, from the main game ----
  check(dev, 'On localhost the Menu has a Dev button', await menuDev(p));
  await p.screenshot({ path: `${out}/v-${dev}-devpage.png` });
  const rec = await E(() => { const r = { live: localStorage.getItem('starcolony_save'), bak: localStorage.getItem('starcolony_save_backup') }; window.__rec = r; document.querySelector('[data-dev="star"]').click(); return r });
  await p.waitForURL(/\/preview\//, { timeout: 8000 }).catch(() => { }); await begin(p);
  const a = await E(() => { const S = window.__SC.S; let beams = S.beams.length; return { path: location.pathname, stage: S.stage, mars: S.pl[1].col, eur: S.pl[2].col, io: S.pl[3].col, beams, glass: S.glass, alloy: S.alloy, goal: GOALS[S.mis][0], live: localStorage.getItem('starcolony_save'), bak: localStorage.getItem('starcolony_save_backup') } });
  check(dev, 'Star City start opens in the preview build: Mars + Europa colonized, beams, Glass and Alloy', /\/preview\//.test(a.path) && a.stage === 3 && a.mars && a.eur && !a.io && a.beams >= 4 && a.glass > 0 && a.alloy > 0, JSON.stringify({ ...a, live: 0, bak: 0 }));
  check(dev, 'Its next goal is exploring the first ring (Star City opens it)', a.goal === 'Explore your first ring', a.goal);
  check(dev, 'The live save (starcolony_save and its backup) is untouched', a.live === rec.live && a.bak === rec.bak && Math.floor(JSON.parse(a.live).cr) === 777);
  await E(() => { paused = false }); await p.waitForTimeout(3000);
  const h = await E(() => { const S = window.__SC.S, c = calc(); return { short: !!S._short, en: c.enP >= c.enC, fo: S.rates.fo, ox: S.rates.ox, pop: Math.round(S.pop), cap: Math.round(c.cap) } });
  check(dev, 'The colony runs healthy (food, oxygen, energy, housing)', !h.short && h.en && h.fo > 0 && h.ox > 0 && h.cap >= h.pop, JSON.stringify(h));
  await p.screenshot({ path: `${out}/v-${dev}-starcity.png` });
  // ---- Metropolis start, from inside the preview ----
  check(dev, 'The preview also has the Dev button', await menuDev(p));
  await E(() => document.querySelector('[data-dev="metro"]').click()); await p.waitForTimeout(1500); await begin(p);
  const m = await E(() => { const S = window.__SC.S; window.__fo0 = 0; let fab = 0, ref = 0; S.pl.forEach(pl => pl.grid.forEach(g => { if (g && g.t === 'fab') fab++; if (g && g.t === 'refin') ref++ })); const c0 = S.circ, r0 = S.net.refined || 0; paused = true; for (let k = 0; k < 600; k++) tick(.1); return { stage: S.stage, io: S.pl[3].col, fab, ref, circ: +(S.circ - c0).toFixed(1), refined: +((S.net.refined || 0) - r0).toFixed(1), short: !!S._short, fo: +S.rates.fo.toFixed(1), ox: +S.rates.ox.toFixed(1), live: JSON.parse(localStorage.getItem('starcolony_save')).cr } });
  check(dev, 'Metropolis start: Io colonized, 4 Refineries and 3 Fabricators running', m.stage === 4 && m.io && m.fab === 3 && m.ref === 4 && m.circ > 2 && m.refined > 5 && !m.short && m.fo > 0 && m.ox > 0 && Math.floor(m.live) === 777, JSON.stringify(m));
  await E(() => { paused = false }); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/v-${dev}-metropolis.png` });
  // ---- mid-disaster ----
  await menuDev(p); await E(() => document.querySelector('[data-dev="dz"]').click()); await p.waitForTimeout(1500); await begin(p); await p.waitForTimeout(600);
  const d = await E(() => { const S = window.__SC.S, z = S._dz, b = document.getElementById('dwarn'); return { k: z && z.k, pi: z && z.pi, left: z && +(z.at - S.t).toFixed(1), txt: b && b.textContent, vis: b && getComputedStyle(b).display !== 'none' } });
  check(dev, 'Mid-disaster: a meteor shower warning about to hit Luna', d.k === 'meteor' && d.pi === 0 && d.left > 0 && d.left <= 10 && d.vis && /Meteor shower on Luna in/.test(d.txt), JSON.stringify(d).slice(0, 140));
  await p.screenshot({ path: `${out}/v-${dev}-disaster.png` });
  const hit = await E(() => { paused = true; for (let k = 0; k < 120; k++) tick(.1); const S = window.__SC.S; let n = 0; S.pl[0].grid.forEach(g => { if (g && g.dmg) n++ }); return { n, dzN: S.dzN } });
  check(dev, '…and it hits', hit.dzN === 1 && hit.n > 0, JSON.stringify(hit));
  // ---- open world (Stage 6b) ----
  await menuDev(p); await E(() => document.querySelector('[data-dev="open"]').click()); await p.waitForTimeout(1500); await begin(p); await p.waitForTimeout(600);
  const ow = await E(() => { const S = window.__SC.S, R = window.__SC.rare, X = window.__SC.world; const pl = [0, 1, 3].map(pi => { const p = S.pl[pi], st = R.PF(pi), F = R.finds(pi).L.filter(f => f.r <= 2);
      return { size: p.size, core: p.core, astro: !!p.astro, r1: R.ringCleared(pi, 1), r2: R.ringCleared(pi, 2), dep: F.filter(f => f.k === 'd' && st[f.i] >= 1).length, taken: F.filter(f => f.k !== 'd' && st[f.i] === 2).length, rareExt: F.filter(f => f.k === 'd' && p.grid[f.i] && p.grid[f.i].t === 'ext').length } });
    let merge = 0, t2 = 0, t3 = 0; S.pl.forEach(p => p.grid.forEach(g => { if (g && g.t === 'merge') merge++ })); for (const b of S.beams) { if (b.tier === 2) t2++; if (b.tier === 3) t3++ }
    paused = true; const m0 = S.msil, g0 = S.garn; for (let k = 0; k < 200; k++) tick(.1); window.__SC.v35.pulse();
    const c = calc(); return { stage: S.stage, pl, merge, t2, t3, msil: Math.round(S.msil), garn: Math.round(S.garn), lg: Math.round(S.lglass), up: S.msil > m0 || S.garn > g0, pb: S.pb[0], short: !!S._short, fo: S.rates.fo, ox: S.rates.ox, en: c.enP >= c.enC } });
  check(dev, 'Open world start: Luna, Mars and Io opened and explored (rings 1-2), rare deposits found and mined, rare minerals in stock, a Luna boost, a Merger, Reinforced and Superconducting beams; the colony runs healthy',
    ow.stage === 4 && ow.pl.every(q => q.size === 40 && q.core > 0 && q.astro && q.r1 && q.r2 && q.dep >= 2 && q.taken >= 8) && ow.pl[0].rareExt >= 2 && ow.pl[1].rareExt >= 2 && ow.merge === 1 && ow.t2 >= 1 && ow.t3 >= 2 && ow.msil >= 100 && ow.garn >= 40 && ow.lg >= 40 && ow.up && ow.pb === 1 && !ow.short && ow.fo > 0 && ow.ox > 0 && ow.en, JSON.stringify(ow));
  await E(() => { paused = false; S.cur = 0; renderAll(); view.z = zoomSteps()[0]; clampView() }); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/v-${dev}-open.png` });
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
// ---- hidden on the live site (even with ?dev=1); shown on a LAN address with ?dev=1 ----
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
for (const [host, q, want] of [['https://taviroz246.github.io/Star-Colony/', '?dev=1', false], ['https://taviroz246.github.io/Star-Colony/', '', false], ['http://192.168.1.50:8765/', '?dev=1', true], ['http://192.168.1.50:8765/', '', false]]) {
  const ctx = await b.newContext({ viewport: DV.pc[0], serviceWorkers: 'block' });
  await ctx.route(host + '**', r => { const u = new URL(r.request().url()); let f = u.pathname.replace(new URL(host).pathname, '/'); if (f === '/') f = '/index.html'; const fp = path.join(root, f);
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: T[path.extname(fp)] || 'application/octet-stream', body: fs.readFileSync(fp) }) });
  const p = await ctx.newPage(); await p.goto(host + 'index.html' + q); await p.waitForTimeout(500);
  await p.evaluate(() => { const s = newState(); s.seen = window.GAME_VERSION; window.__SC.S = s; window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(900);
  const has = await p.evaluate(() => { document.getElementById('bMenu').click(); return !!document.getElementById('mDev') });
  check('host', `${new URL(host).hostname}${q}: Dev button ${want ? 'shown' : 'hidden'}`, has === want, String(has));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
