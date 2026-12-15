// Part 2C test: the clearer top bar. Energy used/produced with a meter (ok / warn / bad), population people/housing
// with a meter, ▲▼– arrows on rates, phone = 2 rows, PC = one column, big numbers not cut off. Screenshots.
// Usage: DEVS=phone,pc,hd,short node s2c.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 900; s.mi = 80; s.pop = 12; s.stage = 1;
    s.tut = { extractor: 1, beam: 1 }; const g = s.pl[0].grid, put = (x, y, t, e = {}) => (g[y * MW + x] = Object.assign({ t, l: 1, dis: 0 }, e));
    g.fill(null); put(1, 1, 'solar'); put(2, 1, 'solar'); put(3, 1, 'solar'); put(1, 2, 'hab'); put(2, 2, 'hab'); put(3, 2, 'oxy'); put(4, 2, 'farm'); window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  const card = k => E(k => { const c = document.querySelector(`#res .r[data-k="${k}"]`); if (!c) return null; const bb = c.querySelector('b'), m = c.querySelector('.mbar');
    return { val: bb.textContent, sub: c.querySelector('i').textContent, cls: c.querySelector('i').className, bar: m && m.className.replace('mbar ', ''), w: m && parseFloat(m.querySelector('i').style.width), cut: bb.scrollWidth > bb.clientWidth + 1 } }, k);
  const set = f => E(f).then(() => E(() => { paused = true; tick(.1); renderRes() }));
  // ---- energy: plenty spare (ok) ----
  await set(() => { });
  let en = await card('en'), c = await E(() => { const c = calc(); return { u: c.enC, p: c.enP } });
  check(dev, 'Energy shows used / produced', en.val.replace(/\s/g, '') === `${c.u}/${c.p}`.replace(/\.0\b/g, ''), `${en.val} (calc ${c.u}/${c.p})`);
  check(dev, 'Energy with room to spare: "x spare", green meter', /spare/.test(en.sub) && en.bar === 'ok', JSON.stringify(en));
  // ---- energy: near full (warn) ----
  await set(() => { const g = P().grid; g[3 * MW + 1] = { t: 'lab', l: 1, dis: 0 }; g[3 * MW + 2] = { t: 'lab', l: 1, dis: 0 }; g[3 * MW + 3] = { t: 'lab', l: 1, dis: 0 }; g[3 * MW + 4] = { t: 'lab', l: 1, dis: 0 }; g[3 * MW + 5] = { t: 'oxy', l: 1, dis: 0 } });   // 13 of 15
  en = await card('en'); check(dev, 'Energy near full: yellow meter', en.bar === 'warn' && en.w >= 85, JSON.stringify(en));
  // ---- energy: short (bad) ----
  await set(() => { const g = P().grid; g[4 * MW + 1] = { t: 'mine', l: 1, dis: 0 }; g[4 * MW + 2] = { t: 'mine', l: 1, dis: 0 } });
  en = await card('en'); c = await E(() => { const c = calc(); return { s: c.enC - c.enP } });
  check(dev, 'Energy short: "Short x", red meter', en.sub === `Short ${Math.round(c.s)}` && en.bar === 'bad' && en.cls === 'neg', JSON.stringify(en));
  await p.screenshot({ path: `${out}/c-${dev}-energy-short.png` });
  // ---- population ----
  let pop = await card('pop'); c = await E(() => calc().cap);
  check(dev, 'Population shows people / housing with "x free"', pop.val.replace(/\s/g, '') === `12/${c}` && /free/.test(pop.sub) && pop.bar === 'ok', JSON.stringify(pop));
  await set(() => { S.pop = calc().cap });
  pop = await card('pop'); check(dev, 'Housing full: "Full", red meter', pop.sub === 'Full' && pop.bar === 'bad', JSON.stringify(pop));
  // ---- arrows ----
  await set(() => { S.rates = { cr: 2.3, mi: 0, fo: -0.6, ox: 0.4, rs: 0.02 } });
  const ar = await E(() => Object.fromEntries(['cr', 'mi', 'fo', 'ox', 'rs'].map(k => [k, document.querySelector(`#res .r[data-k="${k}"] i`).textContent])));
  // renderRes uses S.rates directly; tick() above already replaced them, so set again and only re-render
  await E(() => { S.rates = { cr: 2.3, mi: 0, fo: -0.6, ox: 0.4, rs: 0.02 }; renderRes() });
  const ar2 = await E(() => Object.fromEntries(['cr', 'mi', 'fo', 'ox', 'rs'].map(k => { const e = document.querySelector(`#res .r[data-k="${k}"] i`); return [k, [e.textContent, e.className]] })));
  check(dev, 'Rates have arrows: ▲ rising, ▼ falling, – steady', ar2.cr[0].startsWith('▲') && ar2.cr[1] === 'pos' && ar2.fo[0].startsWith('▼') && ar2.fo[1] === 'neg' && ar2.mi[0].startsWith('–') && ar2.rs[0].startsWith('–'), JSON.stringify(ar2));
  // ---- layout ----
  const lay = await E(() => { const tops = [...document.querySelectorAll('#res .r')].map(e => Math.round(e.getBoundingClientRect().top)); return { n: tops.length, rows: new Set(tops).size } });
  check(dev, dev === 'phone' ? 'Phone: all 9 cards in 2 rows' : 'PC: one column (9 rows)', lay.n === 9 && lay.rows === (dev === 'phone' ? 2 : 9), JSON.stringify(lay));
  // ---- late-game numbers are not cut off ----
  await E(() => { S.pop = 2471; S.cr = 123456; const c0 = calc; window.__calcBig = () => ({ ...c0(), cap: 4882, enC: 3953, enP: 4617, jobs: 100 }); S._c = window.__calcBig(); const R = renderRes; renderRes() });
  const big = { en: await card('en'), pop: await card('pop') };
  check(dev, 'Late-game numbers fit ("3,953/4,617", "2,471/4,882")', !big.en.cut && !big.pop.cut && /3,953/.test(big.en.val) && /4,882/.test(big.pop.val), JSON.stringify({ en: big.en.val, pop: big.pop.val, cut: [big.en.cut, big.pop.cut] }));
  await p.screenshot({ path: `${out}/c-${dev}-late.png` });
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
