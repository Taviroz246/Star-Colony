// Right-click test (PC mouse): never places, always cancels (selection, moving, beam mode, layout selection, window);
// the browser menu is off on the game but works in text fields; left-click still builds. Phone: tap still builds.
// Usage: DEVS=pc,hd,short,phone node rclick.mjs <gameDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, root = process.argv[2]; const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'pc,hd,short,phone').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 5000; s.mi = 500; s.stage = 2; s.tut = { extractor: 1, beam: 1 };
    const g = s.pl[0].grid; g[2 * MW + 4] = { t: 'ext', l: 1, dis: 0 }; g[3 * MW + 4] = { t: 'store', l: 1, dis: 0 }; window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  const tile = i => E(i => { const q = tileRect(i); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, i);
  const empty = 1 * MW + 1, t = await tile(empty);
  if (!touch) {
    await E(() => { sel = 'hab'; renderBuild() });
    await p.mouse.click(t.x, t.y, { button: 'right' }); await p.waitForTimeout(300);
    check(dev, 'Right-click with a building selected does not place it and cancels', await E(i => !P().grid[i] && sel === null, empty));
    await E(() => { moving = 2 * MW + 2 }); await p.mouse.click(t.x, t.y, { button: 'right' }); await p.waitForTimeout(200);
    check(dev, 'Right-click cancels moving (nothing moved)', await E(i => moving === null && !P().grid[i] && P().grid[2 * MW + 2].t === 'hab', empty));
    await E(() => { window.__SC.v35.beamStart(2 * MW + 4) }); await p.mouse.click(t.x, t.y, { button: 'right' }); await p.waitForTimeout(200);
    check(dev, 'Right-click cancels beam mode', await E(() => !window.__SC.v35.beamMode && S.beams.length === 0));
    await E(() => { document.getElementById('bLay').click(); lsel.add(2 * MW + 2); renderLBar() }); await p.mouse.click(t.x, t.y, { button: 'right' }); await p.waitForTimeout(200);
    check(dev, 'Right-click clears a layout selection', await E(() => lsel.size === 0)); await E(() => exitLayout(true));
    await E(() => openTile(2 * MW + 2)); await p.waitForTimeout(500);
    const box = await E(() => { const r = document.querySelector('#mbox h2').getBoundingClientRect(); return { x: r.left + 20, y: r.top + 10 } });
    await p.mouse.click(box.x, box.y, { button: 'right' }); await p.waitForTimeout(200);
    check(dev, 'Right-click closes an open window', await E(() => document.getElementById('modal').style.display !== 'flex'));
    // the browser menu: off on the map, allowed in text fields
    const menu = await E(() => { const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); wc.dispatchEvent(ev); const onMap = ev.defaultPrevented;
      exportSave(); const ta = document.getElementById('xCode'), ev2 = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); ta.dispatchEvent(ev2); const inText = ev2.defaultPrevented; closeModal(); return { onMap, inText } });
    check(dev, 'Browser menu is off on the map, still works in the save-code box', menu.onMap && !menu.inText, JSON.stringify(menu));
    // middle button does not build either
    await E(() => { sel = 'hab' }); await p.mouse.click(t.x, t.y, { button: 'middle' }); await p.waitForTimeout(200);
    check(dev, 'Middle-click does not place', await E(i => !P().grid[i], empty));
    await E(() => { sel = null; renderBuild() });
  }
  // the primary button / a tap still builds
  await p.waitForTimeout(500);
  await E(() => { sel = 'hab'; renderBuild() }); const t2 = await tile(empty);
  if (touch) await p.touchscreen.tap(t2.x, t2.y); else await p.mouse.click(t2.x, t2.y); await p.waitForTimeout(300);
  check(dev, touch ? 'A tap still builds' : 'Left-click still builds', await E(i => P().grid[i] && P().grid[i].t === 'hab', empty));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
