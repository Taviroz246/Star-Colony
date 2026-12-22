// Group 2 test: stage requirements on the goal banner, full words, tap the goal for help with building buttons.
// Usage: DEVS=phone,pc,hd,short node s3req.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 480; s.nextEv = 1e9; s.music = false; s.sfx = false; s.cr = 2000; s.mi = 200; s.stage = 1; s.pop = 82; s.rs = 31;
    s.tut = { extractor: 1, beam: 1 }; s.mis = GOALS.findIndex(m => m[0] === 'Reach the Settlement stage'); const g = s.pl[0].grid;
    for (const [x, y, t] of [[1, 1, 'solar'], [2, 1, 'solar'], [3, 1, 'solar'], [4, 1, 'solar'], [1, 3, 'hab'], [2, 3, 'hab'], [3, 3, 'hab'], [4, 3, 'hab'], [1, 4, 'farm'], [2, 4, 'oxy'], [3, 4, 'lab']]) g[y * MW + x] = { t, l: 2, dis: 0 };
    window.__SC.S = s });
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = true; S.pop = 82; S.rs = 31; tick(.1); S.pop = 82; S.rs = 31; renderRes() });
  const ban = await E(() => ({ goal: document.getElementById('goal').textContent, next: document.getElementById('stnext').textContent }));
  check(dev, 'Goal banner lists each requirement with progress', /Colonists 82 \/ 250/.test(ban.goal) && /Research 31 \/ 2,500/.test(ban.goal), ban.goal);
  check(dev, 'Stage bar names the next stage (4.0.3: requirements live in the goal banner)', ban.next === 'Next stage: Settlement', ban.next);
  await p.screenshot({ path: `${out}/g2-${dev}-banner.png` });
  await E(() => { S.rs = 2600; renderRes() });
  const ok = await E(() => ({ t: document.getElementById('goal').textContent, okN: document.querySelectorAll('#goal .req.ok').length }));
  check(dev, 'A met requirement shows ✓', /✓ Research 2,500 \/ 2,500/.test(ok.t) && ok.okN === 1, ok.t);
  await E(() => { S.rs = 31; renderRes() });
  const words = await E(() => { const t = document.body.innerText; return (t.match(/\b(pop|rs)\b/g) || []) });
  check(dev, 'No "pop" or "rs" anywhere on screen', words.length === 0, JSON.stringify(words));
  // tap the goal banner
  const r = await E(() => { const q = document.getElementById('goal').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } });
  if (touch) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y); await p.waitForTimeout(600);
  const help = await E(() => ({ open: document.getElementById('modal').style.display === 'flex', boxes: document.querySelectorAll('.reqbox').length, fix: [...document.querySelectorAll('[data-pfix]')].map(b => b.dataset.pfix), t: document.getElementById('mbox').textContent }));
  check(dev, 'Tapping the goal explains each requirement with building buttons', help.open && help.boxes === 2 && help.fix.includes('hab') && help.fix.includes('lab') && help.fix.includes('ext') && /Beam Lunar Quartz/.test(help.t), JSON.stringify(help.fix));
  await p.screenshot({ path: `${out}/g2-${dev}-help.png` });
  await E(() => document.querySelector('[data-pfix="lab"]').click()); await p.waitForTimeout(300);
  check(dev, 'The Research Lab button selects it', await E(() => sel === 'lab' && document.getElementById('modal').style.display !== 'flex'));
  await E(() => { sel = null; renderBuild() });
  // the Goals list shows the requirements on the current stage goal
  await E(() => document.getElementById('bMis').click()); await p.waitForTimeout(400);
  check(dev, 'Goals list: the current stage goal shows its requirements', await E(() => /Colonists 82 \/ 250/.test((document.querySelector('.ml.cur') || {}).textContent || '')));
  await E(() => closeModal()); await p.waitForTimeout(300);
  // the Scan button says research
  const scan = await E(() => { S.stage = 2; showColonize(1); const t = (document.getElementById('cS') || {}).textContent || ''; closeModal(); S.stage = 1; return t });
  check(dev, 'Scan button says research', /research$/.test(scan.trim()), scan);
  // during an energy shortage, the goal tap explains the shortage
  await E(() => { for (const i of [1 * MW + 1, 1 * MW + 2, 1 * MW + 3, 1 * MW + 4]) P().grid[i] = null; tick(.1); renderRes() }); await p.waitForTimeout(500);
  await E(() => document.getElementById('goal').click()); await p.waitForTimeout(400);
  check(dev, 'During a shortage the goal tap offers the fix', await E(() => /Short [0-9.]+ energy/.test(document.getElementById('mbox').textContent) && !!document.querySelector('[data-pfix="solar"]')));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
