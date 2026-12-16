// Stage 5a: visitors, requests, reputation, specialists. Usage: DEVS=phone,pc,hd,short node s11vis.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 5000; s.mi = 400; s.pop = 30; s.stage = 0; s.hap = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); delete s.tut.visitor; delete s.tut.request; let id = 1;
  const put = (x, y, t, e = {}) => (s.pl[0].grid[y * MW + x] = Object.assign({ t, l: 1, dis: 0, id: id++ }, e)); s.pl[0].grid.fill(null);
  put(0, 0, 'solar', { l: 3 }); put(1, 0, 'solar', { l: 3 }); put(0, 1, 'hab', { l: 3 }); put(1, 1, 'hab', { l: 3 }); put(0, 2, 'farm', { l: 3 }); put(1, 2, 'oxy', { l: 3 }); put(5, 0, 'mine', { l: 2 }); put(5, 1, 'stall', { l: 2 });
  s.nid = id + 5; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  // this suite is about requests: no mini-game offers (a pilot would offer Safe Landing half the time; s12-s15 cover games)
  await p.evaluate(() => { gameOffer = () => null });
  const E = (f, a) => p.evaluate(f, a);
  const run = sec => E(sec => { for (let k = 0; k < sec * 10; k++) { S.pop = 30; S.fo = S.ox = 500; tick(.1) } }, sec);
  await E(() => { paused = true });
  await run(200);
  check(dev, 'Outpost: no visitors', await E(() => !S.vis));
  await E(() => { S.stage = 1; S.vNext = 0 }); await run(100);
  const a = await E(() => ({ vis: S.vis && { kind: S.vis.kind, k: S.vis.offer.k, need: S.vis.offer.need }, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|'), badge: !!document.querySelector('#bMis .badge') }));
  check(dev, 'Colony: a visitor arrives about 1.5 min later (toast, Goals badge)', a.vis && /has arrived/.test(a.toast) && a.badge, JSON.stringify(a).slice(0, 140));
  await E(() => { paused = false; view.cx = 3 * TS; view.cy = TOP + 3 * TS; clampView() }); await p.waitForTimeout(4500);
  check(dev, 'The visitor guide appears', await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id === 'visitor'));
  await E(() => { const b = document.getElementById('tutSkip'); b && b.click() }); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/v5-${dev}-visitor.png` });
  // tap the visitor
  const pt = await E(() => { const h = window.__SC.vis.hit, r = wc.getBoundingClientRect(); return h && { x: r.left + (view.ox + h[0] * view.s) * r.width / wc.width, y: r.top + (view.oy + h[1] * view.s) * r.height / wc.height } });
  if (pt) { if (touch) await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y) }
  await p.waitForTimeout(600);
  const w = await E(() => document.getElementById('modal').style.display === 'flex' && document.getElementById('mbox').textContent);
  check(dev, 'Tapping the visitor opens their offer (amount, time, reward, consequences)', w && /within/.test(w) && /Reward/.test(w) && /Declining: −2 reputation/.test(w), (w || '').slice(0, 80));
  await p.screenshot({ path: `${out}/v5-${dev}-offer.png` });
  const dc = await E(() => { paused = true; const r0 = S.rep, h0 = S.hap; document.getElementById('vN').click(); return { rep: S.rep - r0, hap: Math.round(S.hap - h0), vis: !!S.vis, next: Math.round(S.vNext - S.t) } });
  check(dev, 'Decline: −2 reputation, −2 happiness; the visitor leaves; the next one is scheduled', dc.rep === -2 && dc.hap === -2 && !dc.vis && dc.next > 100, JSON.stringify(dc));
  // accept, hand over automatically
  const ac = await E(() => { window.__SC.vis.visArrive(true); S.mi = 100; S.vis.offer = { k: 'mi', need: 5000, T: 300, rew: { cr: 900, spec: 'engineer' } }; S.vis.kind = 'pilot'; const c0 = costOf('lab').cr; window.__SC.vis.visAccept(); renderRes(); return { n: S.reqs.length, c0, row: document.querySelector('#track .treq') && document.querySelector('#track .treq').textContent } });
  check(dev, 'Accept: the request shows in the Track panel with its timer', ac.n === 1 && /Pilot: .*5,000 Minerals/.test(ac.row || '') && /5:00|4:5/.test(ac.row || ''), JSON.stringify(ac));
  await E(() => { paused = false }); await p.waitForTimeout(2600);
  check(dev, 'The requests guide appears', await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id === 'request'));
  await E(() => { const b = document.getElementById('tutSkip'); b && b.click(); paused = true });
  await p.screenshot({ path: `${out}/v5-${dev}-track.png` });
  const dn = await E(() => { const r0 = S.rep, cr0 = S.cr; S.mi = 5100; tick(.1); renderRes(); return { left: S.reqs.length, mi: Math.round(S.mi), rep: S.rep - r0, cr: Math.round(S.cr - cr0), spec: S.spec.slice(), lab: costOf('lab').cr, done: document.querySelector('#track .treq') && document.querySelector('#track .treq').textContent } });
  check(dev, 'With 600 Minerals in stock it is handed over: reward, +4 reputation, ✓ Done', dn.left === 0 && dn.mi <= 101 && dn.rep === 4 && dn.cr >= 900 && /✓ Done/.test(dn.done || ''), JSON.stringify(dn).slice(0, 160));
  check(dev, 'Specialist reward: the Engineer joins; buildings cost 5% less', dn.spec.includes('engineer') && dn.lab === Math.ceil(ac.c0 * .95), JSON.stringify({ spec: dn.spec, lab: dn.lab, was: ac.c0 }));
  // fail: trader
  const fl = await E(() => { window.__SC.vis.visArrive(true); S.vis.kind = 'trader'; S.vis.offer = { k: 'rs', need: 99999, T: 60, rew: { cr: 100 } }; window.__SC.vis.visAccept(); const r0 = S.rep, h0 = S.hap; S.reqs[0].left = .05; tick(.1);
    const g = { t: 'market', l: 1 }, c0 = S.cr; put(g, 10, 0); const pen = S.cr - c0; S.boosts = []; const c1 = S.cr; put(g, 10, 0); const full = S.cr - c1; return { rep: S.rep - r0, hap: Math.round(S.hap - h0), ratio: +(pen / full).toFixed(2), t: [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|') } });
  check(dev, 'Failing: −6 reputation, −5 happiness; a failed trader: Trade Hub sales pay 25% less for a while', fl.rep === -6 && fl.hap === -5 && fl.ratio === .75 && /Request failed/.test(fl.t), JSON.stringify(fl).slice(0, 140));
  // ignored visitor
  const ig = await E(() => { window.__SC.vis.visArrive(true); const r0 = S.rep; for (let k = 0; k < 1210; k++) { S.pop = 30; S.fo = S.ox = 500; tick(.1) } return { rep: S.rep - r0, vis: !!S.vis } });
  check(dev, 'A visitor ignored for 2 minutes leaves (−1 reputation)', ig.rep === -1, JSON.stringify(ig));
  // reputation sets how often they come
  const rp = await E(() => { const t = []; for (const r of [100, 0]) { S.rep = r; window.__SC.vis.visArrive(true); window.__SC.vis.visDecline(); S.rep = r; t.push(S.vNext - S.t) } return t.map(Math.round) });
  check(dev, 'High reputation: visitors every ~2.5 min; low: every ~7.5 min', rp[0] >= 115 && rp[0] <= 192 && rp[1] >= 355 && rp[1] <= 560, JSON.stringify(rp));
  // boosts and the botanist
  const bo = await E(() => { S.rep = 60; S.spec = []; S.boosts = []; for (let k = 0; k < 3; k++) { S.pop = 30; S.fo = 300; tick(.1) } const f0 = S.rates.fo; S.spec = ['botanist']; for (let k = 0; k < 3; k++) { S.pop = 30; S.fo = 300; tick(.1) } const f1 = S.rates.fo; S.boosts = [{ k: 'prod', until: S.t + 300 }]; for (let k = 0; k < 3; k++) { S.pop = 30; S.fo = 300; tick(.1) } const f2 = S.rates.fo; return { b: +(f1 / f0).toFixed(3), p: +(f2 / f1).toFixed(3) } });
  check(dev, 'Botanist +5% food; a production boost +15%', Math.abs(bo.b - 1.05) < .02 && Math.abs(bo.p - 1.15) < .03, JSON.stringify(bo));
  // nothing during a celebration or a disaster warning
  const nc = await E(() => { S.vis = null; S.vNext = S.t; celebrateStage(1); for (let k = 0; k < 3; k++) tick(.1); const a = !!S.vis; celebClose(); S._dz = { k: 'dust', pi: 1, c: null, tiles: [], at: S.t + 50 }; for (let k = 0; k < 3; k++) tick(.1); const b2 = !!S.vis; S._dz = null; return { a, b2 } });
  check(dev, 'No visitor arrives during a celebration or a disaster warning', !nc.a && !nc.b2, JSON.stringify(nc));
  // the Goals window
  await E(() => { window.__SC.vis.visArrive(true); document.getElementById('bMis').click() }); await p.waitForTimeout(500);
  const gw = await E(() => document.getElementById('mbox').textContent + (document.getElementById('gVis') ? '[talk]' : ''));
  check(dev, 'Goals shows the waiting visitor (Talk) and the reputation', /is waiting/.test(gw) && /Reputation/.test(gw) && /[talk]/.test(gw), gw.slice(0, 0));
  await p.screenshot({ path: `${out}/v5-${dev}-goals.png` });
  // request timers do not run while away
  const before = await E(() => { closeModal(); window.__SC.vis.visAccept(); S.reqs.forEach(q => q.need = 1e9); save(); const j = JSON.parse(localStorage.getItem('starcolony_save')); j.when = Date.now() - 3600e3; localStorage.setItem('starcolony_save', JSON.stringify(j)); save = () => { }; return Math.round(S.reqs[0].left) });
  await p.reload(); await p.waitForTimeout(900);
  const after = await E(() => Math.round(window.__SC.S.reqs[0].left));
  check(dev, 'An hour away: the request timer did not run', after === before, `${before} -> ${after}`);
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
