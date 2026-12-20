// Stage 3 difficulty + Repair all test. Usage: DEVS=phone,pc,hd,short node s6diff.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 900; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 20000; s.mi = 3000; s.pop = 60; s.stage = 3; s.circ = 40;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.pl[0].size = 8; let id = 1;
  const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0, id: id++ }, e));
  g.fill(null); put(1, 1, 'reactor', { l: 3 }); put(2, 1, 'hab', { l: 3 }); put(3, 1, 'hab', { l: 3 }); put(1, 2, 'farm', { l: 2 }); put(2, 2, 'oxy', { l: 2 }); put(3, 2, 'mine', { l: 2 }); put(4, 2, 'lab');
  s.nid = id + 5; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = true; window.__SC.zoomBy(1); if (innerWidth < 1000) window.__SC.zoomBy(1); view.cx = 4 * TS; view.cy = TOP + 4 * TS; clampView() });
  // ---- rising cost ----
  const rc = await E(() => { const a = costOf('lab'), h = costOf('hab'), ex = costOf('ext'); sel = 'lab'; renderBuild(); const bar = document.querySelector('.bb[data-t="lab"] .c').textContent; const cr0 = S.cr; const T = [...Array(64).keys()].map(q => (q >> 3) * MW + (q & 7)).find(i => !P().grid[i] && !isDepo(0, i % MW, Math.floor(i / MW)) && i > 80); window.__labT = T; tileClick(T); const paid = cr0 - S.cr; const a2 = costOf('lab'); return { a, h, ex, bar, paid, a2 } });
  check(dev, 'Rising cost: a 2nd Research Lab costs +6%, a 3rd Habitat Pod +6% (2 × 3%), the first of a type is base price', rc.a.cr === Math.ceil(150 * 1.06) && rc.h.cr === Math.ceil(60 * 1.06) && rc.ex.cr === 80 && rc.paid === rc.a.cr && rc.a2.cr === Math.ceil(150 * 1.12), JSON.stringify(rc));
  check(dev, 'The build bar shows the rising price', rc.bar.includes(String(rc.a.cr)), rc.bar);
  await E(() => { sel = 'lab'; renderBuild() }); await p.waitForTimeout(400);
  const bc = await E(() => { {const q=document.getElementById('bcQ');if(q&&!document.getElementById('bcard').classList.contains('open'))q.click()} return document.getElementById('bcard') && document.getElementById('bcard').textContent });
  check(dev, 'Building card: "You have 2: each extra one costs 6% more"', /You have 2: each extra one costs 6% more/.test(bc || ''), (bc || '').slice(0, 80));
  await E(() => { sel = 'arc'; renderBuild() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/f-${dev}-card-upkeep.png` });
  const bc2 = await E(() => { {const q=document.getElementById('bcQ');if(q&&!document.getElementById('bcard').classList.contains('open'))q.click()} return document.getElementById('bcard').textContent });
  check(dev, 'Building card shows upkeep for big buildings ("Upkeep 0.7 credits/s")', /Upkeep 0\.7 credits\/s/.test(bc2), bc2.slice(0, 100));
  // ---- upkeep ----
  const up = await E(() => { tileClick(6 * MW + 6); sel = null; renderBuild(); S.cr = 1000; for (let k = 0; k < 10; k++) { S.pop = 60; tick(.1) } return { upk: +S._upk.toFixed(3), exp: +(1100 / 1500).toFixed(3) } });
  check(dev, 'Upkeep is charged for an Arcology (cost / 1500 per second)', Math.abs(up.upk - up.exp) < .01, JSON.stringify(up));
  await E(() => resInfo('cr')); await p.waitForTimeout(400);
  check(dev, 'The credits breakdown lists the upkeep', await E(() => /Upkeep \(big buildings\)/.test(document.getElementById('mbox').textContent)));
  await E(() => closeModal());
  const br = await E(() => { const g = P().grid[6 * MW + 6]; S.cr = 0; for (let k = 0; k < 5; k++) { S.pop = 60; S.hap = 0; tick(.1) } probScan(); return { broke: S._broke, slow: g._slow, prob: g._prob, cr: S.cr } });
  check(dev, 'Out of credits: upkeep buildings run at half speed with the coin badge; credits never go below 0', br.broke && br.slow && br.prob === 'upk' && br.cr >= 0, JSON.stringify(br));
  await E(() => { reindex(); window.__SC.prob.probWindow(P().grid[6 * MW + 6].id) }); await p.waitForTimeout(400);
  check(dev, 'Its fix offers a Market Stall', await E(() => !!document.querySelector('#mbox [data-pfix="stall"]') && /Out of credits for upkeep/.test(document.getElementById('mbox').textContent)));
  await E(() => closeModal());
  const rec = await E(() => { S.cr = 500; for (let k = 0; k < 5; k++) { S.pop = 60; tick(.1) } return { broke: S._broke, slow: P().grid[6 * MW + 6]._slow } });
  check(dev, 'With credits again they run at full speed', !rec.broke, JSON.stringify(rec));
  // ---- caps ----
  const cp = await E(() => { const c = window.__SC.diff.capOf('mi'); S.mi = c * .95; for (let k = 0; k < 3; k++) { S.pop = 60; tick(.1) } probScan(); const m = P().grid[2 * MW + 3]; renderRes(); return { c, prob: m._prob, card: document.querySelector('#res .r[data-k="mi"] i').textContent } });
  check(dev, 'Minerals cap 11,000 at Star City; at 90%+ the Asteroid Mine gets the badge and the card says "% full"', cp.c === 11000 && cp.prob === 'full' && /9\d% full/.test(cp.card), JSON.stringify(cp));
  const cp2 = await E(() => { S.mi = 10999; for (let k = 0; k < 50; k++) { S.pop = 60; tick(.1) } const at = S.mi; S.mi = 15000; for (let k = 0; k < 20; k++) { S.pop = 60; tick(.1) } const over = S.mi; return { at, over } });
  check(dev, 'Minerals stop at the cap; stock already above the cap is never taken away', cp2.at === 11000 && cp2.over >= 15000 - 1, JSON.stringify(cp2));
  await E(() => { reindex(); S.mi = 10500; probScan(); window.__SC.prob.probWindow(P().grid[2 * MW + 3].id) }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/f-${dev}-cap.png` });
  check(dev, 'Its fix offers a Warehouse', await E(() => !!document.querySelector('#mbox [data-pfix="wh"]')));
  const wh = await E(() => { closeModal(); sel = 'wh'; tileClick(6 * MW + 1); sel = null; renderBuild(); return { c: window.__SC.diff.capOf('mi'), m: window.__SC.diff.capOf('glass') } });
  check(dev, 'A Warehouse adds room (+1,500 minerals, +300 materials)', wh.c === 12500 && wh.m === 1100, JSON.stringify(wh));
  // ---- growing needs ----
  const nd = await E(() => { S.pop = 100; S.fo = S.ox = 500; const c = S._c || calc(); tick(.1); return { mul: needMul(), use: +(-S.rates.fo).toFixed(2) } });
  check(dev, 'Colonists need 30% more food and oxygen at Star City', Math.abs(nd.mul - 1.3) < 1e-9, JSON.stringify(nd));
  // ---- stage parts ----
  const sp = await E(() => { S.circ = 10; S.pop = 2300; S.rs = 41000; checkProgress(); const a = S.stage; const reqs = stageReqs(4).map(r => r.label + ':' + r.ok); return { a, reqs } });
  check(dev, 'Metropolis also needs 50 Circuits (shown as a requirement)', sp.a === 3 && sp.reqs.includes('Circuits:false'), JSON.stringify(sp));
  await E(() => { const i = GOALS.findIndex(m => m[0] === 'Reach the Metropolis stage'); S.mis = i; renderRes(); stageHelp(4) }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/f-${dev}-stage-parts.png` });
  check(dev, 'Its help has a Fabricator button', await E(() => !!document.querySelector('#mbox [data-pfix="fab"]')));
  const sp2 = await E(() => { closeModal(); S.circ = 60; checkProgress(); const r = { stage: S.stage, circ: S.circ }; window.__SC.celeb && window.__SC.celeb.open && celebClose(); return r });
  check(dev, 'With 50 Circuits the stage is reached and they are delivered (used up)', sp2.stage === 4 && Math.abs(sp2.circ - 10) < 1e-6, JSON.stringify(sp2));
  // ---- Repair all ----
  const ra = await E(() => { const G = P().grid; for (const i of [2 * MW + 2, 2 * MW + 4, 6 * MW + 6]) { G[i].dmg = 1; G[i].hit = 'meteor'; G[i].dis = 1 } S._after = { pi: 0, c: 2 * MW + 3, k: 'meteor' };
    const L = window.__SC.dz.damagedOn(0).map(e => e.c.cr); S.cr = L[0] + L[1] + 1; S.circ = 1; window.__SC.dz.fixBuilding; return { L } });
  await E(() => { paused = false }); await p.waitForTimeout(700);
  const bn = await E(() => { const b = document.getElementById('dwarn'); return { vis: getComputedStyle(b).display !== 'none', txt: b.textContent } });
  check(dev, 'After a disaster the banner offers "Repair all" with the total cost', bn.vis && /3 buildings damaged on Luna/.test(bn.txt) && /Repair all/.test(bn.txt), bn.txt.slice(0, 80));
  await p.screenshot({ path: `${out}/f-${dev}-repair-all-banner.png` });
  await E(() => { paused = true; reindex(); window.__SC.prob.probWindow(P().grid[2 * MW + 2].id) }); await p.waitForTimeout(500);
  check(dev, "A damaged building's window offers \"Repair all 3\"", await E(() => /Repair all 3/.test(document.getElementById('mbox').textContent)));
  await p.screenshot({ path: `${out}/f-${dev}-repair-all-window.png` });
  const r2 = await E(() => { closeModal(); const b = document.querySelector('#dwarn [data-rall]'); b.click(); return { left: window.__SC.dz.damagedOn(0).length, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|') } });
  check(dev, 'Repair all with too little: the cheapest are repaired first ("Repaired 2 of 3")', r2.left === 1 && /Repaired 2 of 3/.test(r2.toast) && await E(() => !!P().grid[6 * MW + 6].dmg), JSON.stringify(r2).slice(0, 120));
  await E(() => { S.cr = 5000; S.circ = 5; document.querySelector('#dwarn [data-rall]') ? document.querySelector('#dwarn [data-rall]').click() : window.__SC.dz.repairAll(0); dzBanner && 0 }); await p.waitForTimeout(400);
  check(dev, 'When all are repaired the banner goes away', await E(() => getComputedStyle(document.getElementById('dwarn')).display === 'none' && !window.__SC.dz.damagedOn(0).length));
  // ---- old saves: new fields are safe ----
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
