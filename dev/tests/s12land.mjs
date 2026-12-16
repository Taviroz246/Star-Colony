// Stage 5b-1: Safe Landing. Usage: DEVS=phone,pc,hd,short node s12land.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const MW = 40, [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.cr = 1000; s.pop = 30; s.stage = 1; s.hap = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
// an autopilot that plays with real input events: 'touch' (pointer events on the game), 'mouse', or 'keys'
const AUTOPILOT = mode => { const box = document.querySelector('#mg .mgbox'), cv = box.querySelector('canvas'); let holding = false, keys = {};
  const pe = (type, fx) => { const r = cv.getBoundingClientRect(); box.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: mode === 'touch' ? 'touch' : 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: r.left + fx * r.width / 150, clientY: r.top + r.height * .6, bubbles: true, cancelable: true })) };
  const key = (code, on) => { if (!!keys[code] === on) return; keys[code] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true })) };
  window.__ap = setInterval(() => { const M = window.__SC.mg.st; if (!M || M.state !== 'fly' || !M.L) { if (holding) { pe('pointerup', 0); holding = false } for (const c in keys) key(c, false); return }
    const L = M.L, h = M.gy - 7 - L.y, dx = M.pad.x - L.x, vyT = Math.max(16, Math.min(75, h * .5)), vxT = Math.max(-26, Math.min(26, dx * .9)), want = L.vy > vyT || (h < 30 && Math.abs(dx) > 6 && L.vy > 4);
    const steer = L.vx < vxT - 3 ? 1 : L.vx > vxT + 3 ? -1 : 0;
    if (mode === 'keys') { key('Space', want); key('ArrowRight', steer > 0); key('ArrowLeft', steer < 0); return }
    const fx = L.x + steer * 24;
    if (want && !holding) { pe('pointerdown', fx); holding = true } else if (!want && holding) { pe('pointerup', fx); holding = false } else if (holding) pe('pointermove', fx) }, 16) };
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = false });
  // the offer
  const of = await E(() => { const a = window.__SC.mg.gameFor('pilot'); S.stage = 0; const z = window.__SC.mg.gameFor('pilot'); S.stage = 1; window.__SC.vis.visArrive('game'); if (!S.vis) S.vis = { kind: 'pilot', name: 'Test', until: S.t + 120, offer: {} }; S.vis.kind = 'pilot'; S.vis.offer = { game: 'land' }; document.getElementById('bMis').click(); const g = document.getElementById('mbox').textContent; closeModal(); return { a, z, g: /Wants to play Safe Landing/.test(g) } });
  check(dev, 'Pilots offer Safe Landing from Colony (not at Outpost); Goals shows "Wants to play Safe Landing"', of.a === 'land' && !of.z && of.g, JSON.stringify(of));
  await E(() => window.__SC.vis.visWindow()); await p.waitForTimeout(500);
  const ow = await E(() => document.getElementById('mbox').textContent);
  check(dev, 'The offer lists the medals and rewards, and "Not now: −1 reputation"', /Bronze/.test(ow) && /Silver/.test(ow) && /Gold/.test(ow) && /−1 reputation/.test(ow), '');
  await p.screenshot({ path: `${out}/m1-${dev}-offer.png` });
  const r0 = await E(() => S.rep);
  await E(() => document.getElementById('vPlay').click()); await p.waitForTimeout(500);
  const op = await E(() => { const c = document.querySelector('#mg canvas').getBoundingClientRect(), go = document.getElementById('mgGo').getBoundingClientRect(); return { paused, st: window.__SC.mg.st.state, fits: c.left >= 0 && c.top >= 0 && c.right <= innerWidth + .5 && c.bottom <= innerHeight + .5, w: Math.round(c.width), h: Math.round(c.height), go: Math.round(go.height), gow: Math.round(go.width) } });
  check(dev, 'Play: full-screen game, colony paused, how-to card; the game fits the screen; a big Start button', op.paused && op.st === 'intro' && op.fits && op.go >= 48 && op.gow >= 180 && op.h >= 300, JSON.stringify(op));
  await p.screenshot({ path: `${out}/m1-${dev}-intro.png` });
  const goPt = await E(() => { const r = document.getElementById('mgGo').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
  if (touch) await p.touchscreen.tap(goPt.x, goPt.y); else await p.mouse.click(goPt.x, goPt.y);
  await p.waitForTimeout(300);
  check(dev, 'Start: 3-2-1 countdown', await E(() => window.__SC.mg.st.state === 'count'));
  await p.waitForTimeout(3200);
  check(dev, 'Then the craft flies', await E(() => window.__SC.mg.st.state === 'fly' && !!window.__SC.mg.st.L));
  await E(AUTOPILOT, touch ? 'touch' : 'mouse');
  await p.waitForTimeout(2200); await p.screenshot({ path: `${out}/m1-${dev}-fly.png` });
  await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'pause', null, { timeout: 15000 }).catch(() => { });
  await p.waitForTimeout(150); await p.screenshot({ path: `${out}/m1-${dev}-landed.png` });
  await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'done', null, { timeout: 40000 }).catch(() => { });
  const res = await E(() => { clearInterval(window.__ap); const M = window.__SC.mg.st; return M && { score: M.score, tier: M.tier, n: M.n, card: document.getElementById('mgC').textContent } });
  check(dev, `${touch ? 'Touch' : 'Mouse'} play: 3 landings, a medal (silver or gold), the results card`, res && res.n === 3 && res.tier >= 2 && /points/.test(res.card) && /Collect/.test(res.card), JSON.stringify(res).slice(0, 140));
  await p.screenshot({ path: `${out}/m1-${dev}-result.png` });
  const col = await E(() => { const cr0 = S.cr, rp0 = S.rep, M = window.__SC.mg.st, want = M.rew.cr; document.getElementById('mgOk').click(); return { got: Math.round(S.cr - cr0), want, rep: S.rep - rp0, tier: M.tier, open: !!document.getElementById('mg'), paused, vis: !!S.vis } });
  check(dev, 'Collect: the reward and reputation; the game closes, the colony runs again, the pilot leaves', col.got === col.want && col.rep === col.tier && !col.open && !col.paused && !col.vis, JSON.stringify(col));
  // best score: saved on Collect, shown on the how-to card; the first scoring round says "New best!"
  const best = await E(id => { window.__SC.mg.mgOpen(id); const t = document.getElementById('mgC').textContent, b = S.mg[id], shown = t.includes('Best: ' + fmt(b)); document.getElementById('mgX').click(); return { b, shown, gone: !document.getElementById('mg') } }, 'land');
  check(dev, 'Best score saved and shown on the how-to card ("Best: …"); "New best!" on the first results card', best.b === res.score && best.shown && best.gone && /New best!/.test(res.card), JSON.stringify({ ...best, score: res.score }));
  // keyboard play (PC sizes) or a second touch round; and a crash round with no input: no medal, no penalty
  if (!touch) {
    await E(() => window.__SC.mg.mgOpen('land')); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(3300);
    await E(AUTOPILOT, 'keys');
    await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'done', null, { timeout: 40000 }).catch(() => { });
    const kr = await E(() => { clearInterval(window.__ap); const M = window.__SC.mg.st; return M && { score: M.score, tier: M.tier } });
    check(dev, 'Keyboard play (Enter to start, Space to fire, arrows to steer): a medal', kr && kr.tier >= 2, JSON.stringify(kr));
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    check(dev, 'Enter collects', await E(() => !document.getElementById('mg')));
  }
  const cr = await E(() => { window.__SC.mg.mgOpen('land'); return 1 }); await p.waitForTimeout(300);
  await E(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300);
  await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'pause', null, { timeout: 15000 }).catch(() => { });
  await p.waitForTimeout(200); await p.screenshot({ path: `${out}/m1-${dev}-crash.png` });
  const cm = await E(() => { const M = window.__SC.mg.st; return { msg: M.msg && M.msg[0], score: M.score } });
  check(dev, 'No input: the craft crashes ("Crash"), 0 points', cm.msg === 'Crash' && cm.score === 0, JSON.stringify(cm));
  await E(() => { if (window.__SC.mg.st) document.getElementById('mgX').click() }); await p.waitForTimeout(300);
  const q = await E(() => { const M = window.__SC.mg.st; return { st: M && M.state, card: M && document.getElementById('mgC').textContent } });
  check(dev, 'Quitting (✕ / Esc) shows the result: no medal, "no penalty"', q.st === 'done' && /No medal/.test(q.card) && /no penalty/.test(q.card), JSON.stringify(q).slice(0, 100));
  const np = await E(() => { const r = S.rep, c = S.cr; document.getElementById('mgOk').click(); return { rep: S.rep - r, cr: S.cr - c, open: !!document.getElementById('mg') } });
  check(dev, 'A low score costs nothing', np.rep === 0 && np.cr === 0 && !np.open, JSON.stringify(np));
  // "Not now"
  const nn = await E(() => { window.__SC.vis.visArrive('game'); if (!S.vis) S.vis = { kind: 'pilot', name: 'Test', until: S.t + 120, offer: {} }; S.vis.kind = 'pilot'; S.vis.offer = { game: 'land' }; window.__SC.vis.visWindow(); return 1 }); await p.waitForTimeout(500);
  const nr = await E(() => { const r = S.rep; document.getElementById('vNo').click(); return { d: S.rep - r, vis: !!S.vis } });
  check(dev, '"Not now": −1 reputation, the pilot leaves', nr.d === -1 && !nr.vis, JSON.stringify(nr));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
