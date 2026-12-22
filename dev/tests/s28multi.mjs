// 4.0.3: demolish several buildings at once in Layout mode (two taps, count + refund on the button; big structures stay),
// one target (the goal banner is "Step x/y to <next stage>"), and the Cargo Port says it ships to Luna only.
// Usage: node s28multi.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); window.__SC.S = s; S = s; Object.assign(s, { seen: window.GAME_VERSION, stage: 1, t: 900, cr: 3000, mi: 300, fo: 300, ox: 300, rs: 340, music: false, sfx: false, nextEv: 1e9, vNext: 1e9 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1; s.mis = GOALS.findIndex(m => m[0] === 'Build a Research Lab');
  const K = ['hab', 'solar', 'farm', 'oxy'], p = s.pl[0]; let n = 0; for (let y = 0; y < p.size; y++) for (let x = 0; x < p.size; x++) { const i = y * MW + x; if (!p.grid[i] && !isDepo(0, x, y)) p.grid[i] = { t: K[n++ % 4], l: 1, dis: 0 } } return s };
for (const dev of ['phone', 'pc']) {
  const { ctx, p } = await open(b, url, dev); await startWith(p, SETUP); await p.waitForTimeout(400);
  // one target
  const g = await p.evaluate(() => { renderRes(); const st = document.querySelector('#goal .step'); return { step: st && st.textContent, next: document.getElementById('stnext').textContent } });
  check(dev, 'goal banner starts with "Step x/y to Settlement", the stage bar says "Next stage: Settlement"', /^Step \d+\/\d+ to Settlement$/.test(g.step || '') && g.next === 'Next stage: Settlement', JSON.stringify(g));
  await p.screenshot({ path: `${out}/${dev}-steps.png` });
  const last = await p.evaluate(() => { S.mis = GOALS.findIndex(m => m[0] === 'Reach the Settlement stage'); renderRes(); const st = document.querySelector('#goal .step'); return st && st.textContent });
  check(dev, 'on "Reach the Settlement stage" it says "Last step to Settlement"', last === 'Last step to Settlement', last);
  // demolish many
  const before = await p.evaluate(() => { enterLayout(); const L = bldList().slice(0, 3); L.forEach(i => layoutTap(i)); return { n: bldList().length, cr: S.cr, sel: lsel.size } });
  const btn = () => p.evaluate(() => { const e = document.querySelector('#lbar [data-l="del"]'); return e && e.textContent });
  check(dev, 'Layout with 3 selected shows a Demolish button', (await btn()) === 'Demolish', await btn());
  await p.waitForTimeout(4500); await p.click('#lbar [data-l="del"]'); const armed = await btn();
  check(dev, 'first tap asks again with the count and the credits back, nothing removed yet', /^Tap again: demolish 3 \(\+\d+\)$/.test(armed || '') && (await p.evaluate(() => bldList().length)) === before.n, armed);
  await p.screenshot({ path: `${out}/${dev}-demolish-confirm.png` });
  await p.click('#lbar [data-l="del"]'); await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ n: bldList().length, cr: S.cr, sel: lsel.size, btn: !!document.querySelector('#lbar [data-l="del"]') }));
  check(dev, 'second tap removes all 3, credits go up, selection clears', after.n === before.n - 3 && after.cr > before.cr && after.sel === 0 && !after.btn, JSON.stringify({ before, after }));
  await p.screenshot({ path: `${out}/${dev}-demolish-done.png` });
  // cargo text
  const cg = await p.evaluate(() => B.cargo.d);
  check(dev, 'Cargo Port text says it ships to Luna one way and points to the Orbital Relay', /to Luna \(one way\)/.test(cg) && /Orbital Relay/.test(cg), cg);
  const errs = await p.evaluate(() => (window.__errs || []).length).catch(() => 0);
  check(dev, 'no page errors', !errs, errs); await ctx.close() }
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all ok'); process.exit(fails ? 1 : 0);
