// Stage 5b-3: Crystal Rain (trader, from Star City). Usage: DEVS=phone,pc,hd,short node s14rain.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.cr = 1000; s.pop = 60; s.stage = 3; s.hap = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
// a player: chases the lowest crystal it can still reach, steps aside from rocks about to land in the collector.
// 'touch' / 'mouse': holds the pointer and drags it; 'keys': holds ← or →.
const AUTOPILOT = mode => { const box = document.querySelector('#mg .mgbox'), cv = box.querySelector('canvas'); let down = false, k = null;
  const key = (c, t) => dispatchEvent(new KeyboardEvent(t, { code: c }));
  window.__ap = setInterval(() => { const M = window.__SC.mg.st; if (!M || M.state !== 'fly') return; const C = M.C;
    const hw = C.w / 2, tt = m => (C.y - 5 - m.y) / m.vy, rocks = M.it.filter(m => m.rock && m.y < C.y + 4);
    // a spot is unsafe if a rock reaches the collector's row while the collector would be passing or standing there
    const safe = x => rocks.every(r => { const t = tt(r), lo = Math.min(C.x, x) - hw - r.r - 2, hi = Math.max(C.x, x) + hw + r.r + 2, arrive = Math.abs(x - C.x) / 160;
      if (t > arrive + .5) return true; return t < arrive ? !(r.x > lo && r.x < hi) : Math.abs(r.x - x) > hw + r.r + 2 });
    const can = M.it.filter(m => !m.rock && m.y < C.y + 2 && Math.abs(m.x - C.x) - hw <= 160 * Math.max(0, tt(m)) && safe(Math.max(hw + 2, Math.min(M.W - hw - 2, m.x))));
    const tg = can.sort((a, c) => tt(a) - tt(c))[0]; let x = tg ? tg.x : C.x;
    if (!tg && !safe(C.x)) { let bx = C.x, bd = -1e9; for (let s = hw + 2; s <= M.W - hw - 2; s += 4) { if (!safe(s)) continue; const d = -Math.abs(s - C.x); if (d > bd) { bd = d; bx = s } } x = bx }
    x = Math.max(hw + 2, Math.min(M.W - hw - 2, x));
    if (mode === 'keys') { const want = Math.abs(x - C.x) < 3 ? null : x < C.x ? 'ArrowLeft' : 'ArrowRight'; if (want !== k) { if (k) key(k, 'keyup'); if (want) key(want, 'keydown'); k = want } return }
    const r = cv.getBoundingClientRect(), o = { pointerId: 7, pointerType: mode, isPrimary: true, button: 0, buttons: 1, clientX: r.left + x * r.width / M.W, clientY: r.top + r.height * .6, bubbles: true, cancelable: true };
    box.dispatchEvent(new PointerEvent(down ? 'pointermove' : 'pointerdown', o)); down = true }, 40) };
const play = async (p, mode) => { await p.evaluate(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300); if (mode) await p.evaluate(AUTOPILOT, mode);
  await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'done', null, { timeout: 40000 }).catch(() => { });
  return p.evaluate(() => { clearInterval(window.__ap); const M = window.__SC.mg.st; return M && { score: M.score, tier: M.tier, hull: M.hull, best: M.best, got: M.got + "/" + M.nc, left: +M.left.toFixed(1), card: document.getElementById('mgC').textContent } }) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = false });
  // Dev menu lists it; a trader offers it from Star City, not before
  await E(() => document.getElementById('bMenu').click()); await p.waitForTimeout(700); await E(() => document.getElementById('mDev').click()); await p.waitForTimeout(700);
  const dm = await E(() => [...document.querySelectorAll('[data-devplay]')].map(b => b.textContent));
  check(dev, 'Dev menu: "Play: Crystal Rain"', dm.includes('Play: Crystal Rain'), dm.join());
  await E(() => { document.getElementById('devOffer').value = 'game'; document.querySelector('[data-devvis="trader"]').click() }); await p.waitForTimeout(300);
  const sv = await E(() => ({ kind: S.vis && S.vis.kind, game: S.vis && S.vis.offer.game }));
  check(dev, 'Spawn visitor: a trader offering Crystal Rain (Star City)', sv.kind === 'trader' && sv.game === 'rain', JSON.stringify(sv));
  check(dev, 'Not offered before Star City', await E(() => { S.stage = 2; const a = window.__SC.mg.gameFor('trader'); S.stage = 3; return !a }));
  await E(() => window.__SC.vis.visWindow()); await p.waitForTimeout(500);
  check(dev, 'The offer names Crystal Rain with its medals', await E(() => /Crystal Rain/.test(document.getElementById('mbox').textContent) && /Gold/.test(document.getElementById('mbox').textContent)));
  await E(() => document.getElementById('vPlay').click()); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/r-${dev}-intro.png` });
  check(dev, 'The how-to card; no fuel bar', await E(() => /Hold and drag/.test(document.getElementById('mgC').textContent) && getComputedStyle(document.querySelector('.mgfuel')).display === 'none'));
  const cw = await E(() => { const r = document.querySelector('#mg canvas').getBoundingClientRect(); return Math.round(28 * r.width / 150) });
  check(dev, 'The collector is at least 44 px wide on screen', cw >= 44, cw + ' px');
  const res = await play(p, touch ? 'touch' : 'mouse');
  check(dev, `${touch ? 'Touch' : 'Mouse'} drag play: a medal`, res && res.tier >= 1, JSON.stringify(res).slice(0, 140));
  await p.screenshot({ path: `${out}/r-${dev}-result.png` });
  const col = await E(() => { const c0 = S.cr, M = window.__SC.mg.st, w = M.rew.cr; document.getElementById('mgOk').click(); return { got: Math.round(S.cr - c0), w, open: !!document.getElementById('mg'), paused } });
  check(dev, 'Collect pays the reward; the colony runs again', col.got === col.w && !col.open && !col.paused, JSON.stringify(col));
  // best score: saved on Collect, shown on the how-to card; the first scoring round says "New best!"
  const best = await E(id => { window.__SC.mg.mgOpen(id); const t = document.getElementById('mgC').textContent, b = S.mg[id], shown = t.includes('Best: ' + fmt(b)); document.getElementById('mgX').click(); return { b, shown, gone: !document.getElementById('mg') } }, 'rain');
  check(dev, 'Best score saved and shown on the how-to card ("Best: …"); "New best!" on the first results card', best.b === res.score && best.shown && best.gone && /New best!/.test(res.card), JSON.stringify({ ...best, score: res.score }));
  // rules: catch / streak / gold / rock / miss
  await E(() => window.__SC.mg.mgOpen('rain')); await p.waitForTimeout(300); await E(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300);
  const ru = await E(() => { const M = window.__SC.mg.st, C = M.C; M.sp = 99; M.it.length = 0; const s0 = M.score; const drop = (o) => M.it.push({ x: C.x, y: C.y - 4, vx: 0, vy: 1, r: 5, wob: 0, ...o });
    const r = {}; drop({}); return new Promise(res => setTimeout(() => { r.one = M.score - s0; drop({}); setTimeout(() => { r.two = M.score - s0 - r.one; drop({ gold: true }); setTimeout(() => { r.gold = M.score - s0 - r.one - r.two;
      const h = M.hull; drop({ rock: true, r: 6 }); setTimeout(() => { r.rock = h - M.hull; r.streakAfterRock = M.streak; M.streak = 4; M.it.push({ x: C.x + 60 > M.W - 8 ? C.x - 60 : C.x + 60, y: M.gy - 1, vx: 0, vy: 30, r: 5, wob: 0 });
        setTimeout(() => { r.streakAfterMiss = M.streak; M.sp = .5; res(r) }, 250) }, 250) }, 250) }, 250) }, 250)) });
  check(dev, 'Rules: crystal 10, next in a row 11, gold 40+2, a rock costs 1 hull and the streak, a missed crystal ends the streak',
    ru.one === 10 && ru.two === 11 && ru.gold === 42 && ru.rock === 1 && ru.streakAfterRock === 0 && ru.streakAfterMiss === 0, JSON.stringify(ru));
  await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/r-${dev}-play.png` });
  await E(() => document.getElementById('mgX').click()); await p.waitForTimeout(200); await E(() => document.getElementById('mgOk').click());
  if (!touch) {
    await E(() => window.__SC.mg.mgOpen('rain')); await p.waitForTimeout(300);
    const kr = await play(p, 'keys');
    check(dev, 'Keyboard play (← →): catches at least half the crystals', kr && eval(kr.got) >= .5 && kr.hull >= 2, JSON.stringify(kr).slice(0, 120));
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  }
  // standing still under the rain: rocks wreck the collector or the score stays low; no penalty
  await E(() => window.__SC.mg.mgOpen('rain')); await p.waitForTimeout(300);
  const nr = await play(p, null);
  check(dev, 'No input: no medal', nr && nr.tier === 0 && /No medal/.test(nr.card), JSON.stringify(nr).slice(0, 140));
  await p.screenshot({ path: `${out}/r-${dev}-idle.png` });
  const np = await E(() => { const r = S.rep, c = S.cr; document.getElementById('mgOk').click(); return { rep: S.rep - r, cr: S.cr - c } });
  check(dev, 'A low score costs nothing', np.rep === 0 && np.cr === 0, JSON.stringify(np));
  // three rocks end the round early
  await E(() => window.__SC.mg.mgOpen('rain')); await p.waitForTimeout(300); await E(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300);
  const wr = await E(() => { const M = window.__SC.mg.st, C = M.C; M.sp = 99; M.it.length = 0; for (let k = 0; k < 3; k++) M.it.push({ x: C.x, y: C.y - 6 - k * 14, vx: 0, vy: 40, r: 6, rock: true, wob: 0 });
    return new Promise(res => setTimeout(() => res({ state: M.state, hull: M.hull, card: document.getElementById('mgC').textContent }), 1200)) });
  check(dev, '3 rocks end the round early ("Three rocks smashed the collector")', wr.state === 'done' && wr.hull === 0 && /Three rocks smashed/.test(wr.card), JSON.stringify(wr).slice(0, 120));
  await p.screenshot({ path: `${out}/r-${dev}-wreck.png` });
  await E(() => document.getElementById('mgOk').click());
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
