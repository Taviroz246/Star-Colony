// Part 2A test: contracts, offline report, network milestones, save defaults. Phone and PC, with screenshots.
// Usage: node s2a.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// a Luna colony (8x8): extractor on the (5,5) deposit -> Storage -> Trade Hub; plenty of power and people
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 3000; s.mi = 300; s.pop = 40; s.stage = 2;
  s.tut = { extractor: 1, beam: 1 }; s.pl[0].size = 8; const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0 }, e));
  put(5, 5, 'ext', { l: 2 }); put(3, 6, 'ext'); put(4, 4, 'store', { l: 2 }); put(6, 3, 'market'); put(1, 1, 'reactor', { l: 3 }); put(2, 1, 'hab', { l: 3 }); put(3, 1, 'oxy'); put(4, 1, 'farm');
  window.__SC.S = s };
const LINK = () => { paused = true; window.__SC.v35.reindex(); const g = P().grid, id = (x, y) => g[y * MW + x].id;
  S.beams = [{ f: id(5, 5), t: id(4, 4) }, { f: id(3, 6), t: id(4, 4) }, { f: id(4, 4), t: id(6, 3) }]; renderAll(); paused = true };
for (const dev of (process.env.DEVS || 'phone,pc').split(',')) {
  let { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP); await p.evaluate(LINK);
  const E = (f, a) => p.evaluate(f, a);
  const run = sec => E(s => { for (let k = 0; k < s * 10; k++) { S.pop = 40; S.fo = S.ox = 999; tick(.1) } }, sec);
  // ---- contracts ----
  await E(() => { S.nextOffer = 0; window.__SC.auto.conTick(); S.t += 16; window.__SC.auto.conTick() });   // the first offer comes ~15 s after the Trade Hub
  const offers = await E(() => S.offers.map(o => ({ k: o.k, need: o.need, dur: o.dur, rew: o.rew })));
  check(dev, 'A Trade Hub brings contract offers', offers.length >= 1 && ['lq', 'mi', 'fo', 'ox'].includes(offers[0].k) && offers[0].need > 0, JSON.stringify(offers[0]));
  // force a known offer: 60 Lunar Quartz, reward credits + a free Relay
  await E(() => { S.offers = [{ id: ++S.cid, k: 'lq', need: 60, dur: 600, rew: { cr: 700, free: 'relay' } }] });
  await E(() => tileClick(3 * MW + 6)); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/a-${dev}-tradehub-offer.png` });
  const hasOffer = await E(() => !!document.querySelector('[data-cacc]'));
  await E(() => document.querySelector('[data-cacc]').click()); await p.waitForTimeout(300);
  const acc = await E(() => ({ act: S.con.length, offers: S.offers.length, bar: !!document.querySelector('[data-cbar]'), badge: !!document.querySelector('#bMis .badge') }));
  check(dev, 'Accepting moves the offer to active contracts (bar, timer, Goals badge)', hasOffer && acc.act === 1 && acc.offers === 0 && acc.bar && acc.badge, JSON.stringify(acc));
  await p.screenshot({ path: `${out}/a-${dev}-tradehub-active.png` });
  await E(() => closeModal());
  // delivery by beam: the Storage -> Trade Hub beam fills the contract; the rest is sold
  const cr0 = await E(() => S.cr);
  await run(80);
  const del = await E(() => ({ got: S.con.length ? S.con[0].got : 'done', cons: S.net.cons, free: S.free.relay || 0, queued: true }));
  check(dev, 'Crystals beamed into the Trade Hub complete the contract', del.cons === 1 && del.free === 1, JSON.stringify(del));
  await E(() => { started = true; window.__SC.auto.conTick() }); await p.waitForTimeout(400);
  const pop = await E(() => [...document.querySelectorAll('.toast')].some(t => /Contract complete/.test(t.textContent)));   // effects + toast (feedback group 5), no window
  check(dev, 'Completion is announced (toast)', pop); await p.screenshot({ path: `${out}/a-${dev}-contract-done.png` });
  check(dev, 'Reward credits paid', (await E(() => S.cr)) - cr0 >= 700, `+${((await E(() => S.cr)) - cr0).toFixed(0)}`);
  // the free Relay costs nothing
  const fr = await E(() => { const c0 = { cr: S.cr, mi: S.mi, lq: S.lq }; sel = 'relay'; tileClick(2 * MW + 6); sel = null; tick(.1);
    return { built: P().grid[2 * MW + 6] && P().grid[2 * MW + 6].t, dCr: S.cr - c0.cr, dMi: S.mi - c0.mi, free: S.free.relay } });
  check(dev, 'The free Relay Tower is built for nothing', fr.built === 'relay' && fr.dMi === 0 && fr.free === 0 && fr.dCr > -1, JSON.stringify(fr));
  // manual delivery from stock and expiry
  const man = await E(() => { P().grid[4 * MW + 4].st = 50; tick(.1); S.con = [{ id: ++S.cid, k: 'lq', need: 20, dur: 300, rew: { cr: 100 }, got: 0, end: S.t + 300 }]; const lq0 = S.lq; window.__SC.auto.conDeliverStock(S.cid); tick(.1); return { lq0, lq1: S.lq, done: S.net.cons } });
  check(dev, 'Deliver from stock takes Lunar Quartz and completes', man.done === 2 && man.lq0 - man.lq1 >= 19, JSON.stringify(man));
  const exp = await E(() => { S.con = [{ id: ++S.cid, k: 'rm', need: 500, dur: 10, rew: { cr: 1 }, got: 0, end: S.t + 10 }]; S.t += 11; window.__SC.auto.conTick(); return S.con.length });
  check(dev, 'An unfinished contract expires', exp === 0);
  // ---- milestones ----
  await run(30);
  const ms = await E(() => { S.net.moved = Math.max(S.net.moved, 1000); window.__SC.auto.msCheck(); return { ms: Object.keys(S.ms), skin: S.skin, beams: S.beams.length } });
  check(dev, 'Milestones: first flow, contract and 1,000 moved (violet beams)', ms.ms.includes('flow') && ms.ms.includes('con') && ms.ms.includes('m1k') && ms.skin === 'violet', JSON.stringify(ms));
  const boost = await E(() => { const ex = P().grid[5 * MW + 5]; ex.buf = 0; tick(.1); const r0 = ex._rate; S.net.moved = 1e4; window.__SC.auto.msCheck(); ex.buf = 0; tick(.1); return { r0, r1: ex._rate, netb: S.netb } });
  check(dev, 'Milestone 10,000 moved: extractors +10%', Math.abs(boost.r1 / boost.r0 - 1.1) < .01, JSON.stringify(boost));
  await E(() => document.getElementById('bMis').click()); await p.waitForTimeout(500);
  check(dev, 'Goals window shows the Network section and beam colours', await E(() => /Network ·/.test(document.getElementById('mbox').textContent) && document.querySelectorAll('[data-skin]').length >= 3));
  await p.screenshot({ path: `${out}/a-${dev}-goals-network.png` }); await E(() => closeModal());
  // ---- offline report: the game was closed for an hour ----
  await E(() => { S.con = []; S.free = {}; P().grid[4 * MW + 4].st = 0; paused = false; save(); const j = JSON.parse(localStorage.getItem('starcolony_save')); j.when = Date.now() - 3600e3; localStorage.setItem('starcolony_save', JSON.stringify(j)); save = () => { } });   // no save on unload: keep the old timestamp
  const before = await E(() => ({ moved: S.net.moved, cr: S.cr, dep: { ...P().dep } }));
  await p.reload(); await p.waitForTimeout(600);
  const pend = await E(() => { const R = window.__SC.auto.awayPending; return R && { sec: R.sec, mined: +R.mined.toFixed(1), moved: +R.moved.toFixed(1), arrived: +R.arrived.toFixed(1), sold: +R.sold.toFixed(0), lost: +R.lost.toFixed(1), capped: R.capped } });
  // two extractors (levels 2 and 1: 0.72 + 0.4 /s) for an hour, limited by two deposits (300 each + Luna refill 0.2/s, +0.064 at level 2)
  const maxMined = (300 + .264 * 3600) + (300 + .2 * 3600);
  check(dev, '1 h away: report with sensible numbers', pend && pend.sec >= 3597 && pend.mined > 300 && pend.mined <= maxMined + 1 && pend.arrived <= pend.mined + 12 && pend.arrived >= pend.mined * .95 && pend.sold > 0 && !pend.capped, JSON.stringify(pend) + ` (most possible ${maxMined})`);
  await E(() => { window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(800);
  await E(() => { const m = document.getElementById('modal'); if (m && !/While you were away/.test(m.textContent)) m.style.display = 'none' }); await p.waitForTimeout(2600);
  const shown = await E(() => /While you were away/.test(document.getElementById('mbox').textContent) && document.getElementById('modal').style.display === 'flex');
  check(dev, 'The report window opens after starting', shown); await p.screenshot({ path: `${out}/a-${dev}-away.png` }); await E(() => closeModal());
  // 10 h away counts as 2 h
  const cap = await E(() => { const R = window.__SC.auto.offlineRun(36000); return { sec: R.sec, capped: R.capped } });
  check(dev, '10 h away counts as 2 h', cap.sec === 7200 && cap.capped, JSON.stringify(cap));
  // the tab was hidden for 30 minutes
  const hid = await E(() => new Promise(res => { const real = Date.now; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'));
    Date.now = () => real() + 1800e3; Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); Date.now = real;
    const R = window.__SC.auto.awayPending; res(R && { sec: R.sec, moved: +R.moved.toFixed(1) }) }));
  check(dev, 'A tab hidden for 30 min catches up', hid && hid.sec >= 1797 && hid.sec <= 1800, JSON.stringify(hid));
  // ---- an older 3.5 save without the new fields loads with defaults, nothing lost ----
  const old = await E(() => { const j = JSON.parse(localStorage.getItem('starcolony_save')); for (const k of ['net', 'ms', 'skin', 'netb', 'con', 'offers', 'free', 'cid', 'nextOffer']) delete j[k]; const s = upgradeSave(j); return { net: s.net, skin: s.skin, con: Array.isArray(s.con), beams: s.beams.length, cr: Math.round(s.cr) === Math.round(j.cr) } });
  check(dev, 'A save without the new fields gets safe defaults', old.net && old.net.moved === 0 && old.skin === 'cyan' && old.con && old.beams === 3 && old.cr, JSON.stringify(old));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
