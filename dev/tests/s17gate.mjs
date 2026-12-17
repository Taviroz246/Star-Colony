// Stage 6 part 2: the Warp Gate (5 stages, supply lines) and Proxima b. Usage: DEVS=phone,pc,hd,short node s17gate.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// Interplanetary, Luna 12x12, rich in credits and parts; Orbital Relays known
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 600; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.stage = 5; s.pop = 6000; s.rs = 5000;
  s.cr = 5e6; s.mi = 5e5; s.circ = 1000; s.hull = 1000; s.cryo = 1000; s.pl[0].size = 12; s.chap = 4; s.chs = [{ t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }, { t: 0 }]; s.mis = 0;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
const modalText = () => document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '';
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  if (!once) { once = true;
    const d = await E(() => ({ n: PLANETS.length, px: PLANETS[8].n + '/' + PLANETS[8].u + '/' + PLANETS[8].st, gate: B.gate.st + '/' + B.gate.pl, st: window.__SC.gate.GATE_STAGES.map(s => s.n + ':' + Object.keys(s.pay).join('+') + '>' + Object.keys(s.need).join('+')).join(' | '),
      ign: !!window.__SC.gate.GATE_STAGES[4].req && !window.__SC.gate.GATE_STAGES.slice(0, 4).some(s => s.req) }));
    check('all', 'Data: 9 worlds (Proxima b is planet 8, Starlight Shards, Galactic Hub + Gate); Gate placed from Interplanetary on Luna; 5 stages as data (pay from stock, need by beam); only Ignition has a requirement',
      d.n === 9 && d.px === 'Proxima b/shd/6' && d.gate === '5/luna' && d.st.split(' | ').length === 5 && d.ign, JSON.stringify(d));
    const g = await E(() => { const C = window.__SC.ch, n = GOALS.map(m => m[0]), [a, e] = C.chRange(4); return { len: GOALS.length, old: n.includes('Build the Warp Gate'), end: n[e], after: n.slice(e + 1), start: n[a], keys: C.CHAPTERS[4].goals.every(x => C.goalAt(x) >= a && C.goalAt(x) <= e), hub: n.indexOf('Warp Gate stage 4: Power core') < n.indexOf('Reach the Galactic Hub stage') } });
    check('all', 'Goals: chapter 5 = Gate placed and stages 1-4 before the Galactic Hub, ends with "Open the Warp Gate (Ignition)"; then "Colonize Proxima b"', !g.old && g.end === 'Open the Warp Gate (Ignition)' && g.after[0] === 'Colonize Proxima b' && g.keys && g.hub && g.len === 72, JSON.stringify(g));
    check('all', 'Chapter 5 text: the Gate and stages 1-4 now, Ignition needs the Galactic Hub', await E(() => /first four stages now/.test(window.__SC.ch.CHAPTERS[4].intro) && /Galactic Hub/.test(window.__SC.ch.CHAPTERS[4].intro)));
    const dep = await E(() => { const L = [...DEPOS[8]].map(k => k.split(',').map(Number)), o = mapOff(6); return { all: L.every(([x]) => x >= MW / 2), start: L.some(([x, y]) => x >= o && x < o + 6 && y >= o && y < o + 6), n: L.length } });
    check('all', 'Starlight Shard deposits only on the night side (right half), one inside the first 6x6 map', dep.all && dep.start && dep.n >= 5, JSON.stringify(dep));
    const old = await E(() => { const s = JSON.parse(JSON.stringify(newState())); s.pl.length = 8; delete s.gate; delete s.shd; const r = upgradeSave(s); return { pl: r.pl.length, gate: JSON.stringify(r.gate), shd: r.shd } });
    const won = await E(() => { const s = JSON.parse(JSON.stringify(newState())); s.pl.length = 8; delete s.gate; s.won = true; return upgradeSave(s).gate.stage });
    check('all', 'Older won save (old one-piece Gate): the Gate stays open', won === 5, won);
    check('all', 'Older save: gains Proxima b and an empty Gate', old.pl === 9 && old.gate === '{"stage":0,"on":false,"got":{}}' && old.shd === 0, JSON.stringify(old));
  }
  await startWith(p, SETUP);
  await E(() => { closeModal(); S.cur = 0; renderAll(); S.tut.gate = 0; S.mis = GOALS.findIndex(g => g[0] === 'Place the Warp Gate on Luna') }); await p.waitForTimeout(3500);
  const tg = await E(() => ({ id: window.__SC.v35.tut && window.__SC.v35.tut.id, txt: document.getElementById('tutbox') ? document.getElementById('tutbox').textContent : document.body.textContent.match(/Chapter 5: the Warp Gate[^.]*/)?.[0] }));
  check(dev, 'The Warp Gate guide appears at Interplanetary on Luna before the Gate is placed', tg.id === 'gate', JSON.stringify(tg).slice(0, 160));
  await p.screenshot({ path: `${out}/g-${dev}-guide.png` });
  await E(() => tutClose(true)); await p.waitForTimeout(200);
  await E(() => { paused = true; closeModal() }); await p.waitForTimeout(200);
  // placing: needs a free 2x2 space
  const pl = await E(() => { const G = window.__SC.gate, p0 = S.pl[0]; let a = -1; for (let y = 2; y < 10 && a < 0; y++)for (let x = 1; x < 9; x++) { const i = y * MW + x; if (!p0.grid[i] && !G.gateSpaceWhy(i) && G.gateFoot(i).every(j => !p0.grid[j])) { a = i; break } }
    S.cur = 0; sel = 'gate'; const top = 0 * MW + 3; window.__SC.tileClick(top); const refusedTop = count('gate') === 0; window.__SC.tileClick(a); sel = null;
    const placed = count('gate') === 1 && p0.grid[a] && p0.grid[a].t === 'gate'; return { a, refusedTop, placed, spr: SPR.gate.width + 'x' + SPR.gate.height } });
  check(dev, 'Placing the Gate: refused without a 2x2 space, placed on a free one (64 px wide sprite)', pl.refusedTop && pl.placed && pl.spr === '64x86', JSON.stringify(pl));
  const fp = await E(a => { sel = 'hab'; window.__SC.tileClick(a + 1); const blocked = !S.pl[0].grid[a + 1]; sel = null; window.__SC.tileClick(a - MW); const win = /Warp Gate/.test(document.getElementById('mbox').textContent) && document.getElementById('modal').style.display === 'flex'; return { blocked, win } }, pl.a);
  check(dev, 'Its other 3 tiles stay free of buildings; tapping them opens the Gate', fp.blocked && fp.win, JSON.stringify(fp));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/g-${dev}-window.png` });
  const lay = await E(a => { closeModal(); const p0 = S.pl[0]; layoutMode = true; lsel.clear(); layoutTap(a); const gateSel = lsel.size; const h = p0.grid.findIndex(g => g && g.t === 'hab'); lsel.add(h); layoutTap(a + 1); const habStill = p0.grid[h] && p0.grid[h].t === 'hab' && !p0.grid[a + 1]; exitLayout(true); window.__SC.gate.gateWindow(); return { gateSel, habStill } }, pl.a);
  check(dev, 'Layout mode: the Gate can\'t be moved, and nothing moves onto its space', lay.gateSel === 0 && lay.habStill, JSON.stringify(lay));
  const w1 = await E(modalText);
  check(dev, 'Gate window: 5 stages, stage 1 Foundation with its cost and crystals, a Start button', /Foundation/.test(w1) && /Ignition/.test(w1) && /Then beam in/.test(w1) && /Lunar Quartz/.test(w1) && /Start stage 1/.test(w1), w1.slice(0, 120));
  // start stage 1: pays credits and Circuits (after the modal's click guard)
  await p.waitForTimeout(400);
  const s1 = await E(() => { modalAt = -1e9; const c0 = S.cr, k0 = S.circ; document.getElementById('gStart').click(); return { cr: c0 - S.cr, circ: k0 - S.circ, on: S.gate.on, txt: document.getElementById('mbox').textContent } });
  check(dev, 'Start stage 1: pays 60,000 credits and 100 Circuits; the window shows the supply line (Lunar Quartz from a Storage)', s1.cr === 60000 && s1.circ === 100 && s1.on && /0 \/ 500/.test(s1.txt) && /Storage on Luna/.test(s1.txt), JSON.stringify({ ...s1, txt: s1.txt.slice(0, 80) }));
  await p.waitForTimeout(300); await p.screenshot({ path: `${out}/g-${dev}-supply.png` });
  await E(() => closeModal());
  // a Storage with Lunar Quartz beamed into the Gate
  const bm = await E(a => { const p0 = S.pl[0]; let si = -1; for (const d of [-2, 2, -2 * MW, 2 * MW, -MW - 1, MW + 2]) { const j = a + d; if (j >= 0 && !p0.grid[j] && !window.__SC.gate.gateReserved(0, j) && !depKey(0, ...tileXY(j))) { si = j; break } }
    p0.grid[si] = { t: 'store', l: 3, dis: 0, st: 0 }; reindex(); const sid = p0.grid[si].id, gid = p0.grid[a].id; S.beams.push({ f: sid, t: gid }); reindex();
    p0.grid[si].st = 300; S.lq = 300; lunaSync(); for (let k = 0; k < 6; k++) pulse(); return { got: S.gate.got.lq || 0, left: Math.round(p0.grid[si].st), ok: !!(sid && gid) } }, pl.a);
  check(dev, 'Beaming Lunar Quartz from a Storage delivers it to the Gate', bm.ok && bm.got > 0 && bm.got <= 300 && bm.left < 300, JSON.stringify(bm));
  // finish stage 1, then stage 2 by Orbital Relay (Rare Metals + Graviton Ore from other worlds)
  const s2 = await E(a => { S.gate.got.lq = 500; window.__SC.gate.gateCheck(); const done1 = S.gate.stage === 1 && !S.gate.on; const goal = GOALS.find(m => m[0] === 'Warp Gate stage 1: Foundation')[1]();
    window.__SC.gate.gateWindow(); modalAt = -1e9; document.getElementById('gStart').click(); closeModal();
    const p0 = S.pl[0]; let oi = -1; for (const d of [-3, 3, 3 * MW, -3 * MW, 2 * MW - 1]) { const j = a + d; if (j >= 0 && !p0.grid[j] && !window.__SC.gate.gateReserved(0, j) && !depKey(0, ...tileXY(j))) { oi = j; break } }
    p0.grid[oi] = { t: 'orb', l: 3, dis: 0, in: { rm: 40, grav: 40, he: 40 } }; reindex(); const ok = beamOk(IX[p0.grid[oi].id], IX[p0.grid[a].id], true); S.beams.push({ f: p0.grid[oi].id, t: p0.grid[a].id }); reindex();
    for (let k = 0; k < 4; k++) orbPulse();
    return { done1, goal, stage: S.gate.stage, on: S.gate.on, rm: Math.round(S.gate.got.rm || 0), grav: Math.round(S.gate.got.grav || 0), he: S.gate.got.he || 0, heLeft: p0.grid[oi].in.he, ok } }, pl.a);
  check(dev, 'Stage 1 done (goal too); stage 2: an Orbital Relay on Luna beams Rare Metals and Graviton Ore into the Gate, not what it does not need', s2.done1 && s2.goal && s2.stage === 1 && s2.on && s2.rm > 0 && s2.grav > 0 && s2.he === 0 && s2.heLeft === 40 && s2.ok === true, JSON.stringify(s2));
  const grow = await E(() => { const h = () => { const c = SPR.gate.getContext('2d').getImageData(0, 0, 64, 86).data; let n = 0; for (let k = 3; k < c.length; k += 4)if (c[k]) n++; return n };
    S.gate.on = false; window.__SC.gate.gateSprite(); const n1 = h(); S.gate.on = true; S.gate.got.rm = 800; S.gate.got.grav = 600; window.__SC.gate.gateCheck(); const n2 = h(); return { n1, n2, stage: S.gate.stage } });
  check(dev, 'The Gate grows on the map with each stage', grow.stage === 2 && grow.n2 > grow.n1, JSON.stringify(grow));
  // Ignition needs the Galactic Hub
  const ig = await E(() => { S.gate.stage = 4; S.gate.on = false; window.__SC.gate.gateWindow(); const b = document.getElementById('gStart'), t = document.getElementById('mbox').textContent; return { dis: b.disabled, txt: /Needs the Galactic Hub stage/.test(t) } });
  check(dev, 'Ignition can\'t start before the Galactic Hub (button off, reason shown)', ig.dis && ig.txt, JSON.stringify(ig));
  await E(() => closeModal());
  // Proxima b is locked until the Gate opens
  const lk = await E(() => { renderPlanets(); const t = document.querySelector('.pl[data-p="8"]').textContent; showColonize(8); const m = document.getElementById('mbox').textContent; closeModal(); return { t, m: /Open the Warp Gate/.test(m) } });
  check(dev, 'Before the Gate opens: the Proxima b tab says "Warp Gate", and it can\'t be colonized', /Proxima b · Warp Gate/.test(lk.t) && lk.m, JSON.stringify(lk));
  // the Gate opens: chapter 5 complete, Star Ranks, Proxima b
  await p.waitForTimeout(400);
  await E(() => { S.stage = 6; S.gate.on = true; S.gate.got = { bio: 600 }; window.__SC.gate.gateCheck() }); await p.waitForTimeout(1200);
  const op = await E(() => ({ won: S.won, open: window.__SC.gate.gateIsOpen(), ch: window.__SC.ch.chDone(4), celeb: document.getElementById('celeb') && document.querySelector('#celeb .csub').textContent + ' | ' + document.querySelector('#celeb .ccards').textContent }));
  check(dev, 'Ignition done: the Gate opens (won), chapter 5 complete, "Star Ranks begin", "Proxima b can be colonized"', op.won && op.open && op.ch && /Chapter 5 of 5 complete/.test(op.celeb) && /Star Ranks begin/.test(op.celeb) && /Proxima b can be colonized/.test(op.celeb), JSON.stringify(op).slice(0, 220));
  await p.screenshot({ path: `${out}/g-${dev}-open.png` });
  await p.waitForTimeout(800); await E(() => { const c = document.getElementById('celeb'); if (c) c.click() }); await p.waitForTimeout(300);
  await E(() => { closeModal(); const e = window.__SC.gate.gateAt(), [x, y] = tileXY(e.i); view.cx = x * TS + 32; view.cy = TOP + y * TS; clampView && clampView() }); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/g-${dev}-gate-map.png` });
  // colonize Proxima b, day and night
  const px = await E(() => { renderPlanets(); const t = document.querySelector('.pl[data-p="8"]').textContent; S.pl[8].scan = 'ruins'; showColonize(8); modalAt = -1e9; const b = document.getElementById('cY'); if (b) b.click(); closeModal(); return { t, col: S.pl[8].col } });
  check(dev, 'After: the Proxima b tab can be scanned/colonized, and colonizing works', !/Warp Gate/.test(px.t) && px.col, JSON.stringify(px));
  const dn = await E(() => { const G = window.__SC.gate, p8 = S.pl[8], n = p8.size, o = mapOff(n); S.cur = 8; renderAll(); closeModal();
    const day = 1 * MW + 0, night = 1 * MW + (n - 1); sel = 'farm'; window.__SC.tileClick(day); const farmDay = !!p8.grid[day]; window.__SC.tileClick(night); const farmNight = p8.grid[night] && p8.grid[night].t === 'farm'; sel = null;
    const sd = 3 * MW + 0, sn = 3 * MW + (n - 1); p8.grid[sd] = { t: 'solar', l: 1, dis: 0 }; p8.grid[sn] = { t: 'solar', l: 1, dis: 0 }; reindex(); mineTick(.1, 1, 1);
    const u = { t: 'arc', l: 1, dis: 0 }, ud = 4 * MW + 0, un = 4 * MW + (n - 1); p8.grid[ud] = u; const uDay = upkeepOf(u, 8); p8.grid[ud] = null; p8.grid[un] = u; const uNight = upkeepOf(u, 8);
    return { isDay: G.proxDay(day), isNight: !G.proxDay(night), farmDay, farmNight, xmDay: p8.grid[sd]._xm, xmNight: p8.grid[sn]._xm, uDay, uNight, feed: FEED[8], rn: RN.shd } });
  check(dev, 'Proxima b: farms refused on the day side, fine at night; solar x2 by day, none at night; night upkeep x2; Shards feed Labs',
    dn.isDay && dn.isNight && !dn.farmDay && dn.farmNight && dn.xmDay >= 2 && dn.xmNight < .01 && dn.uNight > 0 && Math.abs(dn.uNight - 2 * dn.uDay) < 1e-9 && dn.feed === 'lab' && dn.rn === 'Starlight Shards', JSON.stringify(dn));
  await p.waitForTimeout(1500); await E(() => { closeModal(); const c = document.getElementById('celeb'); if (c) c.click() });
  await E(() => { if (celeb) celebClose(); closeModal(); S.tut.proxima = 0; S.cur = 8; renderAll() }); await p.waitForTimeout(3500);
  const tp = await E(() => window.__SC.v35.tut && window.__SC.v35.tut.id);
  check(dev, 'The Proxima b day/night guide appears on Proxima b', tp === 'proxima', tp);
  await p.screenshot({ path: `${out}/g-${dev}-proxima-guide.png` });
  await E(() => tutClose(true)); await p.waitForTimeout(200); await p.waitForTimeout(800); await E(() => { if (typeof celeb !== 'undefined' && celeb) celebClose() }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/g-${dev}-proxima.png` });
  const tabs = await E(() => [...document.querySelectorAll('#planets .pl')].map(e => +e.dataset.p).join() + (THUMB.gate !== gateCanvas(0, false).toDataURL() && THUMB.gate === gateCanvas(5, false).toDataURL() ? '' : ' wrong-icon'));
  check(dev, 'Planet tabs: Proxima b comes last; the Gate icon shows the finished Gate', tabs === '0,1,6,2,3,4,7,5,8', tabs);
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
