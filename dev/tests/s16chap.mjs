// Stage 6 part 1: chapters + planet unlock moves. Usage: DEVS=phone,pc,hd,short node s16chap.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const SETUP = () => { const s = newState(); s.seen = window.GAME_VERSION; s.t = 5; s.nextEv = 1e9; s.vNext = 1e9; s.music = false; s.sfx = false; s.cr = 5000;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); window.__SC.S = s };
const modalText = () => document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '';
let once = false;
for (const dev of (process.env.DEVS || 'phone,pc,hd,short').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  const E = (f, a) => p.evaluate(f, a);
  if (!once) { once = true;
    const un = await E(() => ({ pl: Object.fromEntries(PLANETS.map(q => [q.id, q.st])), b: ['ice', 'magx', 'he3', 'biox', 'shield', 'sulfx', 'gravx', 'rmx'].map(k => k + ':' + B[k].st).join(' ') }));
    check('all', 'Planet unlocks follow the chapters: Mars/Europa/Ceres Settlement, Io/Titan Star City, Venus/Gaia Metropolis; their buildings too; Shield Generator at Star City',
      JSON.stringify(un.pl) === JSON.stringify({ luna: 0, mars: 2, europa: 2, io: 3, titan: 3, gaia: 4, ceres: 2, venus: 4, proxima: 6 }) && un.b === 'ice:2 magx:3 he3:3 biox:4 shield:3 sulfx:4 gravx:2 rmx:2', JSON.stringify(un));
    const gl = await E(() => { const C = window.__SC.ch, names = GOALS.map(m => m[0]); const keys = C.CHAPTERS.flatMap(h => h.goals).filter(n => C.goalAt(n) < 0);
      const ranges = C.CHAPTERS.map((h, c) => C.chRange(c)); const cont = ranges.every(([a, b2], c) => b2 >= a && (c === 0 ? a === 0 : a === ranges[c - 1][1] + 1)) && ranges[4][1] === GOALS.length - 6;
      return { n: GOALS.length, same: names.join('|') === C.GOAL_ORDER.join('|'), dup: names.length - new Set(names).size, keys, cont, ranges, euro: names.indexOf('Colonize Europa') < names.indexOf('Reach the Star City stage'), io: names.indexOf('Colonize Io') < names.indexOf('Reach the Metropolis stage'), gaia: names.indexOf('Colonize Gaia') < names.indexOf('Reach the Interplanetary stage') } });
    check('all', 'Goals: 72 in chapter order, none lost or doubled, every key goal exists, chapters cover the list in order; Europa before Star City, Io before Metropolis, Gaia before Interplanetary',
      gl.n === 72 && gl.same && gl.dup === 0 && !gl.keys.length && gl.cont && gl.euro && gl.io && gl.gaia, JSON.stringify(gl));
    check('all', 'Title screen and texts say nine worlds; nothing says six or eight planets', await E(() => /Nine worlds/.test(document.body.textContent) && !/\b(six|eight|8) (planets|worlds)\b/i.test(document.documentElement.outerHTML)));
    // an older save (goal order v2, no chapters) keeps its place by goal name and sees its chapter card once
    const mg = await E(() => { const s = JSON.parse(JSON.stringify(newState())); s.gv = 2; delete s.chap; delete s.chs; delete s.vhelp; s.stage = 2; s.t = 3000;
      s.mis = 30; /* "Colonize Europa" in the old order */ const r = upgradeSave(s); return { mis: r.mis, name: GOALS[r.mis][0], gv: r.gv, chap: r.chap, chs: !!r.chs[1] } });
    check('all', 'Older save: the goal it was on keeps its place by name (goal list 5); the current chapter card will show once', mg.name === 'Colonize Europa' && mg.gv === 5 && mg.chap === 0 && mg.chs, JSON.stringify(mg));
  }
  await startWith(p, SETUP, { chapters: true });
  await E(() => { paused = false }); await p.waitForTimeout(1600);
  const c1 = await E(modalText);
  check(dev, 'New game: the Chapter 1 card (First Light, Luna, key goals)', /Chapter 1 · First Light/.test(c1) && /Luna/.test(c1) && /Have 3 beams running/.test(c1) && /Let's go/.test(c1), c1.slice(0, 90));
  await p.screenshot({ path: `${out}/c-${dev}-ch1.png` });
  check(dev, 'It is shown once (S.chap 0, start time saved)', await E(() => S.chap === 0 && S.chs[0] && S.chs[0].t >= 0));
  await E(() => document.querySelector('#mbox [data-close]').click()); await p.waitForTimeout(1300);
  check(dev, 'No second card', await E(() => document.getElementById('modal').style.display !== 'flex'));
  // Goals: chapter groups
  await E(() => document.getElementById('bMis').click()); await p.waitForTimeout(500);
  const gw = await E(() => ({ h: [...document.querySelectorAll('#mbox .chhd')].map(e => e.className + ':' + e.querySelector('b').textContent), first: document.querySelector('#mbox .chhd').nextElementSibling.className }));
  check(dev, 'Goals: 5 chapter headers + "After the Gate", chapter 1 current, each before its first goal', gw.h.length === 6 && /After the Gate/.test(gw.h[5]) && /cur/.test(gw.h[0]) && /Chapter 5 · Beyond/.test(gw.h[4]) && /ml/.test(gw.first), JSON.stringify(gw).slice(0, 160));
  await p.screenshot({ path: `${out}/c-${dev}-goals.png` });
  await E(() => document.querySelector('#mbox [data-close]').click()); await p.waitForTimeout(300);
  // Menu -> Chapters
  await E(() => document.getElementById('bMenu').click()); await p.waitForTimeout(500);
  await E(() => document.getElementById('mChap').click()); await p.waitForTimeout(400);
  const cp = await E(() => ({ rows: [...document.querySelectorAll('#mbox .chrow')].map(r => r.className.replace('chrow ', '')), open: document.querySelectorAll('#mbox [data-chap]').length, txt: document.getElementById('mbox').textContent }));
  check(dev, 'Menu → Chapters: 5 rows, 1 current and 4 locked (names hidden)', cp.rows.join() === 'cur,lock,lock,lock,lock' && cp.open === 1 && !/Red & Ice/.test(cp.txt), JSON.stringify(cp.rows));
  const rh = await E(() => { const r = document.querySelector('#mbox .chrow'); return r.getBoundingClientRect().height });
  check(dev, 'Chapter rows are big enough to tap (≥ 44 px)', rh >= 44, Math.round(rh) + ' px');
  await p.screenshot({ path: `${out}/c-${dev}-chapters.png` });
  await E(() => document.querySelector('[data-chap="0"]').click()); await p.waitForTimeout(300);
  check(dev, 'Tapping a chapter shows its card again (without changing progress)', await E(() => /Chapter 1 · First Light/.test(document.getElementById('mbox').textContent) && /Close/.test(document.getElementById('mbox').textContent) && S.chap === 0));
  await p.waitForTimeout(500); await E(() => document.querySelector('#mbox [data-close]').click()); await p.waitForTimeout(200);
  check(dev, 'The card closes', await E(() => document.getElementById('modal').style.display !== 'flex'));
  // a stage that ends no chapter: the usual stage celebration
  await E(() => { S.pop = 45; checkProgress() }); await p.waitForTimeout(400);
  const cs = await E(() => document.getElementById('celeb') && document.querySelector('#celeb .csub').textContent);
  check(dev, 'Colony stage: the normal stage celebration', cs && /Stage 2 of 7/.test(cs), cs);
  await p.waitForTimeout(800); await E(() => document.getElementById('celeb').click()); await p.waitForTimeout(300);
  // the stage that ends chapter 1: chapter-complete celebration, then the Chapter 2 card
  await E(() => { S.pop = 260; S.rs = 2600; checkProgress() }); await p.waitForTimeout(500);
  const cc = await E(() => document.getElementById('celeb') && { sub: document.querySelector('#celeb .csub').textContent, cards: document.querySelector('#celeb .ccards').textContent, chap: document.querySelector('#celeb .cbox').classList.contains('chap') });
  check(dev, 'Settlement: "Chapter 1 of 5 complete" with its numbers, Settlement reached, and Mars, Europa and Ceres can be colonized',
    cc && /Chapter 1 of 5 complete/.test(cc.sub) && /in this chapter/.test(cc.cards) && /beams running/.test(cc.cards) && /Settlement reached/.test(cc.cards) && /Mars can be colonized/.test(cc.cards) && /Europa can be colonized/.test(cc.cards) && /Ceres can be colonized/.test(cc.cards) && cc.chap, JSON.stringify(cc).slice(0, 200));
  await p.screenshot({ path: `${out}/c-${dev}-complete.png` });
  check(dev, 'No chapter card while the celebration is open', await E(() => S.chap === 0));
  await p.waitForTimeout(800); await E(() => document.getElementById('celeb').click()); await p.waitForTimeout(1600);
  const c2 = await E(modalText);
  check(dev, 'Then the Chapter 2 card: Red & Ice · Mars, Europa, Ceres', /Chapter 2 · Red & Ice/.test(c2) && /Mars, Europa, Ceres/.test(c2) && /Help a visitor/.test(c2), c2.slice(0, 90));
  await p.screenshot({ path: `${out}/c-${dev}-ch2.png` });
  await p.waitForTimeout(500); await E(() => document.querySelector('#mbox [data-close]').click());
  // Star City and Metropolis open the right worlds; chapter 3 and 4 cards
  await E(() => { S.stage = 3; S.chap = 2; S.chs[2] = { t: S.t } }); await p.waitForTimeout(200);
  const cards3 = await E(() => { window.__SC.ch.chComplete(2, 4); const t = document.querySelector('#celeb .ccards').textContent; document.getElementById('celeb').remove(); celeb = null; document.body.classList.remove('celebOn'); return t });
  check(dev, 'Metropolis (end of chapter 3) opens Venus and Gaia', /Venus can be colonized/.test(cards3) && /Gaia can be colonized/.test(cards3), cards3.slice(0, 120));
  // helping a visitor: a mini-game medal counts
  const vh = await E(() => { const v0 = S.vhelp; window.__SC.mg.mgOpen('land'); const M = window.__SC.mg.st; M.score = 500; window.__SC.mg.mgFinish(); document.getElementById('mgOk').click(); return { add: S.vhelp - v0, goal: GOALS[window.__SC.ch.goalAt('Help a visitor')][1]() } });
  check(dev, '"Help a visitor": a mini-game medal counts', vh.add === 1 && vh.goal === true, JSON.stringify(vh));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
