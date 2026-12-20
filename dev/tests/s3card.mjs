// Group 3 test: the docked building card. Usage: DEVS=phone,pc,hd,short node s3card.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 2000; s.mi = 200; s.stage = 1; s.pop = 20;
    s.tut = { extractor: 1, beam: 1 }; window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  const tapCard = async t => { const r = await E(t => { const e = document.querySelector(`.bb[data-t="${t}"]`); e.scrollIntoView({ block: 'nearest', inline: 'center' }); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, t);
    if (touch) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y); await p.waitForTimeout(450) };
  // phone (4.0.2): the card is a one-line chip; read the whole card by opening the chip, then close it again
  const card = async () => { const o = await E(() => { const q = document.getElementById('bcQ'), h = document.getElementById('bcard'); if (!q || h.classList.contains('open')) return false; q.click(); return true });
    if (o) await p.waitForTimeout(200); const r = await card0(); if (o) { await E(() => document.getElementById('bcQ').click()); await p.waitForTimeout(200) } return r };
  const card0 = () => E(() => { const h = document.getElementById('bcard'); return h && h.style.display === 'block' ? { t: h.textContent.replace(/\s+/g, ' '), warn: !!h.querySelector('.bwarn'), red: h.querySelectorAll('.bcost .neg').length, rect: h.getBoundingClientRect().toJSON() } : null });
  // select a Research Lab
  await tapCard('lab'); let c = await card();
  check(dev, 'Selecting a building shows the docked card (purpose, makes, uses, cost)', c && /Research Lab/.test(c.t) && /Produces research/.test(c.t) && /Makes/.test(c.t) && /Uses/.test(c.t) && /workers/.test(c.t) && /Cost/.test(c.t), c && c.t.slice(0, 160));
  check(dev, 'It says the Lab can be fed with Lunar Quartz (+25%)', c && /Feed with Lunar Quartz by beam: \+25%/.test(c.t));
  check(dev, 'No short-lived toast for the selection', await E(() => ![...document.querySelectorAll('.toast')].some(t => /Produces research/.test(t.textContent))));
  await p.screenshot({ path: `${out}/g3-${dev}-lab.png` });
  // the Extractor: needs a deposit
  await tapCard('ext'); c = await card();
  check(dev, 'Extractor card: must stand on a deposit, mines Lunar Quartz', c && /Must stand on a crystal deposit/.test(c.t) && /mines 0.4\/s/.test(c.t), c && c.t.slice(0, 200));
  // a Hydro Farm on Luna: fed on Gaia only
  await tapCard('farm'); c = await card();
  check(dev, 'Farm card on Luna: fed with Bio-Spores on Gaia only', c && /Fed with Bio-Spores on Gaia only/.test(c.t));
  // can't afford: the cost turns red
  await E(() => { S.cr = 10; renderRes(); renderBuild() }); await p.waitForTimeout(400); c = await card();
  check(dev, 'Costs you cannot pay turn red', c && c.red >= 1);
  await E(() => { S.cr = 2000; renderRes() });
  // placement warning merged: energy short
  if (!touch) await p.mouse.move(5, 5); await E(() => { P().grid[4 * MW + 1] = { t: 'lab', l: 1, dis: 0 }; tick(.1); S.stage = 1; sel = 'drill'; renderBuild() }); await p.waitForTimeout(400); c = await card();
  check(dev, 'The placement warning is in the card ("short")', c && c.warn && /short/.test(c.t), c && c.t.slice(-120));
  await p.screenshot({ path: `${out}/g3-${dev}-drill-warning.png` });
  // the card stays while placing, and goes away with ✕ / right-click
  await E(() => { sel = 'hab'; renderBuild() }); await p.waitForTimeout(350);
  const tile = await E(() => { const q = tileRect(1 * MW + 1); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
  if (touch) await p.touchscreen.tap(tile.x, tile.y); else await p.mouse.click(tile.x, tile.y); await p.waitForTimeout(400);
  const built = await E(() => P().grid[1 * MW + 1] && P().grid[1 * MW + 1].t === 'hab');
  check(dev, 'A tap on the map still builds while the card is open', built);
  await E(() => document.getElementById('bcX').click()); await p.waitForTimeout(350);
  check(dev, '✕ cancels the selection and hides the card', !(await card()) && await E(() => sel === null));
  if (!touch) {
    await E(() => { sel = 'hab'; renderBuild() }); await p.waitForTimeout(300);
    await p.mouse.click(tile.x + 5, tile.y + 5, { button: 'right' }); await p.waitForTimeout(350);
    check(dev, 'Right-click cancels and hides the card', !(await card()));
    // hover over build buttons (PC)
    const r = await E(() => { const e = document.querySelector('.bb[data-t="solar"]'); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
    await p.mouse.move(r.x, r.y); await p.waitForTimeout(400); c = await card();
    check(dev, 'Hover over a build button shows its card', c && /Solar Array/.test(c.t) && /energy/.test(c.t));
    const lk = await E(() => { const e = document.querySelector('.bb.lock'); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
    await p.mouse.move(lk.x, lk.y); await p.waitForTimeout(400); c = await card();
    check(dev, 'Hover over a locked button shows "Unlocks at the ... stage"', c && /Unlocks at the/.test(c.t), c && c.t.slice(-60));
    await p.screenshot({ path: `${out}/g3-${dev}-hover-locked.png` });
    await p.mouse.move(5, 5); await p.waitForTimeout(350);
    check(dev, 'Leaving the build list hides the hover card', !(await card()));
  }
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
