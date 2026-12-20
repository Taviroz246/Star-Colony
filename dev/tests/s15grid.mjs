// Stage 5b-4: Power Grid (scientist, from Metropolis). Usage: DEVS=phone,pc,hd,short node s15grid.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.cr = 1000; s.pop = 60; s.stage = 4; s.hap = 60;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
// The scripted player knows the answer. It looks at each new grid for LOOK s, then does one action every TAP s:
// 1 in 5 is a wrong tap on a random tile, otherwise it turns a tile that is not yet in its answer position.
const PLAYER = { LOOK: 1.5, TAP: .5, WRONG: .2 };
// fast balance check: the same player simulated (not in real time) over many rounds, with the game's own scoring
const SIM = ({ LOOK, TAP, WRONG, rounds }) => { const G = window.__SC.mg.pg, gm = window.__SC.mg.GAMES.grid, out = [];
  for (let r = 0; r < rounds; r++) { let left = gm.len, score = 0, all = false;
    for (let k = 0; k < 3 && left > 0; k++) { const P = G.make(k), L = G.L[k], rot = P.T.filter(t => t.m && !t.b); left -= LOOK; let taps = 0, lit = 0;
      while (left > 0) { const pw = G.pow(P); lit = pw.lit; if (pw.lit === pw.nb) break; left -= TAP; if (left <= 0) break;
        const bad = rot.filter(t => !t.decoy && t.m !== t.sol), t = Math.random() < WRONG || !bad.length ? rot[Math.floor(Math.random() * rot.length)] : bad[0]; t.m = G.rot(t.m); taps++ }
      const pw = G.pow(P); if (pw.lit === pw.nb && left > 0) { score += L.pts + (taps <= P.par ? 20 : 0); if (k === 2) { score += 5 * Math.ceil(left); all = true } } else { score += 20 * pw.lit; left = 0 } }
    const tier = gm.tiers.filter(t => score >= t).length; out.push({ score, tier, all }) }
  const s = out.map(o => o.score).sort((a, c) => a - c), share = t => Math.round(100 * out.filter(o => o.tier === t).length / rounds);
  return { median: s[s.length >> 1], p10: s[Math.floor(s.length * .1)], p90: s[Math.floor(s.length * .9)], none: share(0), bronze: share(1), silver: share(2), gold: share(3) } };
// the same player in real time, by touch, mouse or keyboard
const AUTOPILOT = ({ mode, LOOK, TAP, WRONG }) => { const box = document.querySelector('#mg .mgbox'), cv = box.querySelector('canvas'); let wait = LOOK, last = performance.now(), k = -1;
  const key = c => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })) };
  window.__ap = setInterval(() => { const M = window.__SC.mg.st, now = performance.now(), dt = (now - last) / 1000; last = now; if (!M || M.state !== 'fly') return;
    if (M.k !== k) { k = M.k; wait = LOOK } wait -= dt; if (wait > 0) return; wait = TAP;
    const P = M.P, rot = P.T.map((t, c) => [t, c]).filter(([t]) => t.m && !t.b), bad = rot.filter(([t]) => !t.decoy && t.m !== t.sol);
    const [, c] = Math.random() < WRONG || !bad.length ? rot[Math.floor(Math.random() * rot.length)] : bad[0], i = c % P.n, j = (c / P.n) | 0;
    if (mode === 'keys') { if (!M.kb) key('ArrowLeft'); for (let d = M.cur[0]; d < i; d++) key('ArrowRight'); for (let d = M.cur[0]; d > i; d--) key('ArrowLeft');
      for (let d = M.cur[1]; d < j; d++) key('ArrowDown'); for (let d = M.cur[1]; d > j; d--) key('ArrowUp'); key('Space'); return }
    const r = cv.getBoundingClientRect(), o = { pointerId: 9, pointerType: mode, isPrimary: true, button: 0, buttons: 1, clientX: r.left + (P.x0 + (i + .5) * P.ts) * r.width / M.W, clientY: r.top + (P.y0 + (j + .5) * P.ts) * r.height / M.H, bubbles: true, cancelable: true };
    box.dispatchEvent(new PointerEvent('pointerdown', o)); box.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 })) }, 30) };
const play = async (p, mode) => { await p.evaluate(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300); if (mode) await p.evaluate(AUTOPILOT, { mode, ...PLAYER });
  await p.waitForFunction(() => window.__SC.mg.st && window.__SC.mg.st.state === 'done', null, { timeout: 45000 }).catch(() => { });
  return p.evaluate(() => { clearInterval(window.__ap); const M = window.__SC.mg.st; return M && { score: M.score, tier: M.tier, solved: M.solved, left: +M.left.toFixed(1), card: document.getElementById('mgC').textContent } }) };
// in the page: put every tile in its answer position but one, which then needs one clockwise tap
const ALMOST = () => { const M = window.__SC.mg.st, P = M.P, G = window.__SC.mg.pg; const c = P.T.findIndex(t => t.m && !t.b && !t.decoy);
  P.T.forEach(t => { if (!t.decoy && t.m) t.m = t.sol }); P.T[c].m = G.rotL(P.T[c].sol); P.taps = 0; P.par = 1; M.pw = G.pow(P); return c };
const tapCell = (c, button = 0) => { const M = window.__SC.mg.st, P = M.P, box = document.querySelector('#mg .mgbox'), r = box.querySelector('canvas').getBoundingClientRect();
  const o = { pointerId: 4, pointerType: 'mouse', isPrimary: true, button, buttons: button ? 2 : 1, clientX: r.left + (P.x0 + (c % P.n + .5) * P.ts) * r.width / M.W, clientY: r.top + (P.y0 + (((c / P.n) | 0) + .5) * P.ts) * r.height / M.H, bubbles: true, cancelable: true };
  box.dispatchEvent(new PointerEvent('pointerdown', o)); box.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 })) };
const start = async p => { await p.evaluate(() => window.__SC.mg.mgOpen('grid')); await p.waitForTimeout(300); await p.evaluate(() => document.getElementById('mgGo').click()); await p.waitForTimeout(3300) };
let simDone = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev);
  await startWith(p, SETUP);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { paused = false });
  if (!simDone) { simDone = true;
    // the puzzle maker: 300 grids per level
    const gen = await E(() => { const G = window.__SC.mg.pg, bad = []; for (let k = 0; k < 3; k++) for (let r = 0; r < 300; r++) { const P = G.make(k), L = G.L[k];
      const nb = P.T.filter(t => t.b).length, sum = P.T.reduce((s, t) => s + (t.m && !t.b && !t.decoy ? G.dist(t.m, t.sol) : 0), 0), straight = P.T.filter(t => (t.sol === 5 || t.sol === 10) && !t.b).every(t => G.dist(t.m, t.sol) <= 1);
      const solved = P.T.map(t => ({ ...t, m: t.b || t.decoy ? t.m : t.sol })), sp = G.pow({ ...P, T: solved });
      const cells = P.T.filter(t => t.sol).length; if (cells > L.max || P.par < L.min || G.pow(P).lit > 0 || nb !== L.b || sum !== P.par || !straight || sp.lit !== sp.nb) bad.push({ k, cells, par: P.par, nb, sum, straight, sol: sp.lit + '/' + sp.nb }) } return bad.slice(0, 3) });
    check('all', 'Puzzle maker (900 grids): the answer powers every building; start needs ≥ 4/6/8 taps with nothing lit; par = sum of clockwise taps; straight tiles need ≤ 1', gen.length === 0, JSON.stringify(gen));
    check('all', 'Par counts symmetric tiles: straight 1 turn, cross 0, corner up to 3', await E(() => { const d = window.__SC.mg.pg.dist; return d(5, 10) === 1 && d(10, 10) === 0 && d(15, 15) === 0 && d(3, 9) === 3 && d(3, 6) === 1 && d(7, 14) === 1 }));
    const normal = await E(SIM, { ...PLAYER, rounds: 2000 }), slow = await E(SIM, { ...PLAYER, TAP: .8, rounds: 2000 }), quick = await E(SIM, { ...PLAYER, LOOK: 1, TAP: .35, WRONG: .1, rounds: 2000 });
    console.log('balance  normal', JSON.stringify(normal), '\nbalance  slow  ', JSON.stringify(slow), '\nbalance  quick ', JSON.stringify(quick));
    check('all', 'Balance: the normal player gets gold in at least 1 round of 4 and a medal almost always', normal.gold >= 25 && normal.none <= 5, JSON.stringify(normal));
    check('all', 'Balance: the slow player (0.8 s a tap) mostly gets bronze or silver, rarely gold', slow.bronze + slow.silver >= 60 && slow.gold <= 30, JSON.stringify(slow));
  }
  // Dev menu, offer, how-to
  await E(() => document.getElementById('bMenu').click()); await p.waitForTimeout(700); await E(() => document.getElementById('mDev').click()); await p.waitForTimeout(700);
  const dm = await E(() => [...document.querySelectorAll('[data-devplay]')].map(b => b.textContent));
  check(dev, 'Dev menu: "Play: Power Grid" (all four games)', dm.includes('Play: Power Grid') && dm.length === 4, dm.join());
  await E(() => { document.getElementById('devOffer').value = 'game'; document.querySelector('[data-devvis="sci"]').click() }); await p.waitForTimeout(300);
  const sv = await E(() => ({ kind: S.vis && S.vis.kind, game: S.vis && S.vis.offer.game }));
  check(dev, 'Spawn visitor: a scientist offering Power Grid (Metropolis)', sv.kind === 'sci' && sv.game === 'grid', JSON.stringify(sv));
  check(dev, 'Not offered before Metropolis', await E(() => { S.stage = 3; const a = window.__SC.mg.gameFor('sci'); S.stage = 4; return !a }));
  await E(() => window.__SC.vis.visWindow()); await p.waitForTimeout(500);
  check(dev, 'The offer names Power Grid with its medals', await E(() => /Power Grid/.test(document.getElementById('mbox').textContent) && /Gold/.test(document.getElementById('mbox').textContent)));
  await E(() => document.getElementById('vPlay').click()); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/g-${dev}-intro.png` });
  check(dev, 'The how-to card; no fuel bar', await E(() => /Tap a tile/.test(document.getElementById('mgC').textContent) && getComputedStyle(document.querySelector('.mgfuel')).display === 'none'));
  const ts = await E(() => { const r = document.querySelector('#mg canvas').getBoundingClientRect(); return [32, 26].map(t => Math.round(t * r.width / 150)) });
  check(dev, 'Tiles are at least 44 px on screen (4x4 and 5x5 grids)', Math.min(...ts) >= 44, ts.join(' / ') + ' px');
  const res = await play(p, touch ? 'touch' : 'mouse');
  check(dev, `${touch ? 'Touch' : 'Mouse'} play (scripted player, real time): a medal`, res && res.tier >= 1, JSON.stringify(res).slice(0, 150));
  await p.screenshot({ path: `${out}/g-${dev}-result.png` });
  const col = await E(() => { const c0 = S.cr, M = window.__SC.mg.st, w = M.rew.cr || 0; document.getElementById('mgOk').click(); return { got: Math.round(S.cr - c0), w, open: !!document.getElementById('mg'), paused } });
  check(dev, 'Collect pays the reward; the colony runs again', col.got === col.w && !col.open && !col.paused, JSON.stringify(col));
  // best score: saved on Collect, shown on the how-to card; the first scoring round says "New best!"
  const best = await E(id => { window.__SC.mg.mgOpen(id); const t = document.getElementById('mgC').textContent, b = S.mg[id], shown = t.includes('Best: ' + fmt(b)); document.getElementById('mgX').click(); return { b, shown, gone: !document.getElementById('mg') } }, 'grid');
  check(dev, 'Best score saved and shown on the how-to card ("Best: …"); "New best!" on the first results card', best.b === res.score && best.shown && best.gone && /New best!/.test(res.card), JSON.stringify({ ...best, score: res.score }));
  // rules
  await start(p);
  await p.screenshot({ path: `${out}/g-${dev}-play.png` });
  const r1 = await E(tapCell => { const M = window.__SC.mg.st, P = M.P, G = window.__SC.mg.pg, c = P.T.findIndex(t => t.m && !t.b && t.m !== G.rot(t.m)), m0 = P.T[c].m; const f = new Function('return ' + tapCell)();
    f(c); const cw = P.T[c].m === G.rot(m0) && P.taps === 1; f(c, 2); const ccw = P.T[c].m === m0 && P.taps === 2;
    const cv = document.querySelector('#mg canvas'), ov = document.getElementById('mg'), cm = e => !e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    const b = P.T.findIndex(t => t.b), bm = P.T[b].m; f(b); return { cw, ccw, menuBlocked: cm(cv) && cm(ov), buildingFixed: P.T[b].m === bm && P.taps === 2 } }, tapCell.toString());
  check(dev, 'A tap turns a tile clockwise, right-click anticlockwise; the browser menu is blocked; buildings do not turn', r1.cw && r1.ccw && r1.menuBlocked && r1.buildingFixed, JSON.stringify(r1));
  const r2 = await E(([ALMOST, tapCell]) => { const M = window.__SC.mg.st, c = new Function('return ' + ALMOST)()(), s0 = M.score; new Function('return ' + tapCell)()(c);
    return { pts: M.score - s0, state: M.state, msg: M.msg && M.msg[0] } }, [ALMOST.toString(), tapCell.toString()]);
  await p.waitForTimeout(1300);
  const k1 = await E(() => window.__SC.mg.st.k);
  check(dev, 'Solving grid 1 at par: 100 + 20, "Grid online!", then grid 2', r2.pts === 120 && r2.state === 'pause' && r2.msg === 'Grid online!' && k1 === 1, JSON.stringify({ ...r2, k1 }));
  // partial credit at time out: one building lit
  const r3 = await E(() => { const M = window.__SC.mg.st, P = M.P, G = window.__SC.mg.pg; P.T.forEach(t => { if (!t.decoy && t.m) t.m = t.sol });
    for (const t of P.T) { if (!t.m || t.b || t.decoy) continue; t.m = G.rot(t.m); const pw = G.pow(P); if (pw.lit >= 1 && pw.lit < pw.nb) { M.pw = pw; break } t.m = t.sol }
    M.pw = G.pow(P); window.__s0 = M.score; M.left = .05; return M.pw.lit });
  await p.waitForTimeout(400);
  const r3b = await E(() => { const M = window.__SC.mg.st; return { add: M.score - window.__s0, state: M.state, card: document.getElementById('mgC').textContent } });
  check(dev, 'Time out with buildings lit: +20 each, said on the card', r3 >= 1 && r3b.add === 20 * r3 && r3b.state === 'done' && /Time! \d building/.test(r3b.card), JSON.stringify({ lit: r3, ...r3b }).slice(0, 140));
  await E(() => document.getElementById('mgOk').click());
  // all three solved early: time bonus, the round ends
  await start(p);
  for (let k = 0; k < 3; k++) { await E(([ALMOST, tapCell]) => { const c = new Function('return ' + ALMOST)()(); new Function('return ' + tapCell)()(c) }, [ALMOST.toString(), tapCell.toString()]); await p.waitForTimeout(1300) }
  const r4 = await E(() => { const M = window.__SC.mg.st; return { score: M.score, solved: M.solved, state: M.state, tier: M.tier, card: document.getElementById('mgC').textContent } });
  check(dev, 'All 3 grids early: 450 + par bonuses + 5 per second left, round ends with a gold medal', r4.solved === 3 && r4.state === 'done' && r4.score > 510 && r4.tier === 3 && /All 3 grids online/.test(r4.card), JSON.stringify(r4).slice(0, 140));
  await p.screenshot({ path: `${out}/g-${dev}-gold.png` });
  await E(() => document.getElementById('mgOk').click());
  if (!touch) {
    await E(() => window.__SC.mg.mgOpen('grid')); await p.waitForTimeout(300);
    const kr = await play(p, 'keys');
    check(dev, 'Keyboard play (arrows move the cursor, Space turns): a medal', kr && kr.tier >= 1, JSON.stringify(kr).slice(0, 120));
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    await start(p);
    const kq = await E(() => { const M = window.__SC.mg.st, P = M.P, G = window.__SC.mg.pg, key = (c, s) => dispatchEvent(new KeyboardEvent('keydown', { code: c, shiftKey: !!s }));
      key('ArrowRight'); const shown = M.kb === 1 && M.cur[0] === 0; const c = M.cur[1] * P.n + M.cur[0], m0 = P.T[c].m; key('KeyQ'); const q = P.T[c].m === G.rotL(m0); key('Space', true); const sh = P.T[c].m === G.rotL(G.rotL(m0));
      return { shown, q, sh } });
    check(dev, 'Keyboard: the first arrow shows the cursor; Q and Shift+Space turn anticlockwise', kq.shown && kq.q && kq.sh, JSON.stringify(kq));
    await p.screenshot({ path: `${out}/g-${dev}-cursor.png` });
    await E(() => document.getElementById('mgX').click()); await p.waitForTimeout(200); await E(() => document.getElementById('mgOk').click());
  }
  // no input: no medal, no penalty
  await E(() => window.__SC.mg.mgOpen('grid')); await p.waitForTimeout(300);
  const nr = await play(p, null);
  check(dev, 'No input: no medal, and no "New best!" for 0 points', nr && nr.tier === 0 && nr.score === 0 && !/New best/.test(nr.card) && /No medal/.test(nr.card), JSON.stringify(nr).slice(0, 120));
  const np = await E(() => { const r = S.rep, c = S.cr; document.getElementById('mgOk').click(); return { rep: S.rep - r, cr: S.cr - c } });
  check(dev, 'A low score costs nothing', np.rep === 0 && np.cr === 0, JSON.stringify(np));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
