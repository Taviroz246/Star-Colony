// Stage 5b-2: Meteor Defense + Dev menu entries. Usage: DEVS=phone,pc,hd,short node s13met.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.cr = 1000; s.pop = 30; s.stage = 2; s.hap = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
// taps the lowest meteor like a player would (every 150 ms), by touch or mouse; or presses Space
const AUTOPILOT = mode => { const box = document.querySelector('#mg .mgbox'), cv = box.querySelector('canvas'); let n = 0;
  window.__ap = setInterval(() => { const M = window.__SC.mg.st; if (!M || M.state !== 'fly' || !M.met.length) return; const m = M.met.reduce((a, c) => a.y > c.y ? a : c);
    if (mode === 'keys') { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })), 60); return }
    const r = cv.getBoundingClientRect(), o = { pointerId: 20 + (n++ % 5), pointerType: mode, isPrimary: true, button: 0, clientX: r.left + (m.x + m.vx * .03) * r.width / M.W + (Math.random() - .5) * 8, clientY: r.top + (m.y + m.vy * .03) * r.height / M.H + (Math.random() - .5) * 8, bubbles: true, cancelable: true };
    box.dispatchEvent(new PointerEvent('pointerdown', { ...o, buttons: 1 })); box.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 })) }, 150) };
const play = async (p, mode) => { await p.evaluate(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300); if (mode) await p.evaluate(AUTOPILOT, mode);
  await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'done', null, { timeout: 40000 }).catch(() => { });
  return p.evaluate(() => { clearInterval(window.__ap); const M = window.__SC.mg.st; return M && { score: M.score, tier: M.tier, shields: M.shields, left: +M.left.toFixed(1), card: document.getElementById('mgC').textContent } }) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = false });
  // Dev menu
  await E(() => document.getElementById('bMenu').click()); await p.waitForTimeout(700); await E(() => document.getElementById('mDev').click()); await p.waitForTimeout(700);
  const dm = await E(() => ({ play: [...document.querySelectorAll('[data-devplay]')].map(b => b.textContent), vis: [...document.querySelectorAll('[data-devvis]')].map(b => b.textContent) }));
  check(dev, 'Dev menu: "Play: Safe Landing", "Play: Meteor Defense" and Spawn visitor (4 kinds)', dm.play.slice(0, 2).join() === 'Play: Safe Landing,Play: Meteor Defense' && dm.vis.length === 4, JSON.stringify(dm));
  await p.screenshot({ path: `${out}/m2-${dev}-devmenu.png` });
  await E(() => { document.getElementById('devOffer').value = 'game'; document.querySelector('[data-devvis="astro"]').click() }); await p.waitForTimeout(300);
  const sv = await E(() => ({ kind: S.vis && S.vis.kind, game: S.vis && S.vis.offer.game }));
  check(dev, 'Spawn visitor: an astronaut offering Meteor Defense (from Settlement)', sv.kind === 'astro' && sv.game === 'meteor', JSON.stringify(sv));
  await E(() => { S.stage = 1; const a = window.__SC.mg.gameFor('astro'); S.stage = 2; window.__a1 = a });
  check(dev, 'Not offered before Settlement', await E(() => !window.__a1));
  await E(() => window.__SC.vis.visWindow()); await p.waitForTimeout(500);
  check(dev, 'The offer names Meteor Defense with its medals', await E(() => /Meteor Defense/.test(document.getElementById('mbox').textContent) && /Gold/.test(document.getElementById('mbox').textContent)));
  await E(() => document.getElementById('vPlay').click()); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/m2-${dev}-intro.png` });
  const fuel = await E(() => getComputedStyle(document.querySelector('.mgfuel')).display);
  check(dev, 'The how-to card; no fuel bar in this game', await E(() => /Tap a meteor/.test(document.getElementById('mgC').textContent)) && fuel === 'none', fuel);
  // tap targets: a normal meteor's tap area on screen
  const tt = await E(() => { const r = document.querySelector('#mg canvas').getBoundingClientRect(); return Math.round((6 + 9) * 2 * r.width / 150) });
  check(dev, 'Big tap targets: a normal meteor can be hit within a ≥ 44 px circle', tt >= 44, tt + ' px');
  const res = await play(p, touch ? 'touch' : 'mouse');
  check(dev, `${touch ? 'Touch' : 'Mouse'} play: a silver or gold medal`, res && res.tier >= 2, JSON.stringify(res).slice(0, 120));
  await p.screenshot({ path: `${out}/m2-${dev}-result.png` });
  const col = await E(() => { const c0 = S.cr, M = window.__SC.mg.st, w = M.rew.cr; document.getElementById('mgOk').click(); return { got: Math.round(S.cr - c0), w, open: !!document.getElementById('mg'), paused } });
  check(dev, 'Collect pays the reward; the colony runs again', col.got === col.w && !col.open && !col.paused, JSON.stringify(col));
  // best score: saved on Collect, shown on the how-to card; the first scoring round says "New best!"
  const best = await E(id => { window.__SC.mg.mgOpen(id); const t = document.getElementById('mgC').textContent, b = S.mg[id], shown = t.includes('Best: ' + fmt(b)); document.getElementById('mgX').click(); return { b, shown, gone: !document.getElementById('mg') } }, 'meteor');
  check(dev, 'Best score saved and shown on the how-to card ("Best: …"); "New best!" on the first results card', best.b === res.score && best.shown && best.gone && /New best!/.test(res.card), JSON.stringify({ ...best, score: res.score }));
  // mid-game screenshot, a miss, a big meteor taking two hits
  await E(() => window.__SC.mg.mgOpen('meteor')); await p.waitForTimeout(300); await E(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300);
  const mech = await E(() => { const M = window.__SC.mg.st, F = window.__SC.mg; const s0 = M.score; M.met.length = 0; F.st && 0;
    const G = window.__mgfn = null; return s0 });
  const m2 = await E(() => { const M = window.__SC.mg.st; M.met.length = 0; M.met.push({ x: 75, y: 60, vx: 0, vy: 0, r: 8, hp: 2, pts: 25, rot: 0 }); const box = document.querySelector('#mg .mgbox'), cv = box.querySelector('canvas'), r = cv.getBoundingClientRect();
    const tap = (x, y) => { const o = { pointerId: 3, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: r.left + x * r.width / 150, clientY: r.top + y * r.height / 242, bubbles: true }; box.dispatchEvent(new PointerEvent('pointerdown', o)); box.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 })) };
    const s0 = M.score; tap(20, 200); const miss = M.score === s0 && M.rings.length > 0; tap(75, 60); const one = M.met.length === 1; tap(75, 60); const two = M.met.length === 0 && M.score > s0; return { miss, one, two } });
  check(dev, 'A tap on empty sky shows a ring and scores nothing; a big meteor takes 2 hits', m2.miss && m2.one && m2.two, JSON.stringify(m2));
  await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/m2-${dev}-play.png` });
  await E(() => document.getElementById('mgX').click()); await p.waitForTimeout(200); await E(() => document.getElementById('mgOk').click());
  if (!touch) {
    await E(() => window.__SC.mg.mgOpen('meteor')); await p.waitForTimeout(300);
    const kr = await play(p, 'keys');
    check(dev, 'Keyboard play (Space blasts the lowest meteor): a medal', kr && kr.tier >= 1, JSON.stringify(kr).slice(0, 100));
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  }
  // no input: shields run out and the round ends early, no medal, no penalty
  await E(() => window.__SC.mg.mgOpen('meteor')); await p.waitForTimeout(300);
  const nr = await play(p, null);
  check(dev, 'No input: 3 meteors land, the round ends early ("Three meteors hit the colony"), no medal', nr && nr.shields === 0 && nr.tier === 0 && /No medal/.test(nr.card) && /Three meteors hit the colony/.test(nr.card), JSON.stringify(nr).slice(0, 120));
  await p.screenshot({ path: `${out}/m2-${dev}-hit.png` });
  const np = await E(() => { const r = S.rep, c = S.cr; document.getElementById('mgOk').click(); return { rep: S.rep - r, cr: S.cr - c } });
  check(dev, 'A low score costs nothing', np.rep === 0 && np.cr === 0, JSON.stringify(np));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
