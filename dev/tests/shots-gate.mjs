// Screenshots of the Warp Gate and megaproject windows at the stages that cost rare minerals (3-5), at every test size.
// Also checks the cost line fits: no chip wider than the window, nothing cut off at the right, Start button reachable.
// Usage: DEVS=phone,pc,hd,short node shots-gate.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); Object.assign(s, { seen: window.GAME_VERSION, t: 3000, stage: 6, cr: 1e6, mi: 1e5, music: false, sfx: false, nextEv: 1e9, vNext: 1e9 });
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.pl[0].col = true; s.pl[0].size = 12; s.pl[0].grid[START] = { t: 'hab', l: 1, dis: 0 }; window.__SC.S = s };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev); const E = (f, a) => p.evaluate(f, a);
  await startWith(p, SETUP);
  const fit = async () => E(() => { const m = document.querySelector('#modal .box') || document.querySelector('#modal > div'), r = m.getBoundingClientRect(), bad = [];
    for (const e of m.querySelectorAll('.gcost svg')) { const q = e.getBoundingClientRect(); if (q.width > 24 || q.height > 24) bad.push('cost icon ' + Math.round(q.width) + 'px') }
    for (const e of m.querySelectorAll('p, .ic, img, button')) { const q = e.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) bad.push(e.tagName + ':' + e.textContent.slice(0, 30)) }
    const st = m.querySelector('#gStart,#mStart'); if (st) { st.scrollIntoView({ block: 'nearest' }); const q = st.getBoundingClientRect(); if (q.bottom > innerHeight || q.top < 0) bad.push('start button off-screen') }
    return { bad, sw: m.scrollWidth > m.clientWidth + 1 } });
  for (const k of [2, 3, 4]) {
    await E(k => { S.gate = S.gate || {}; Object.assign(S.gate, { stage: k, on: false, got: {} }); window.__SC.gate.gateWindow() }, k); await p.waitForTimeout(300);
    const f = await fit(); check(dev, `Gate stage ${k + 1} window fits`, !f.bad.length && !f.sw, JSON.stringify(f));
    await E(() => { const m = document.querySelector('#modal .box') || document.querySelector('#modal > div'); m.scrollTop = 0 });
    await p.screenshot({ path: `${out}/${dev}-gate${k + 1}.png` });
    await E(() => closeModal());
  }
  for (const t of ['elev', 'swarm', 'beacon', 'starl']) for (const k of [2, 4]) {
    await E(([t, k]) => { window.__SC.mega.mpS(); Object.assign(S.mp[t], { stage: k, on: false, got: {} }); window.__SC.mega.megaWindow(t) }, [t, k]); await p.waitForTimeout(250);
    const f = await fit(); check(dev, `${t} stage ${k + 1} window fits`, !f.bad.length && !f.sw, JSON.stringify(f));
    if (t === 'elev' || k === 4) { await E(() => { const m = document.querySelector('#modal .box') || document.querySelector('#modal > div'); m.scrollTop = 0 }); await p.screenshot({ path: `${out}/${dev}-${t}${k + 1}.png` }) }
    await E(() => closeModal());
  }
  check(dev, 'No page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
