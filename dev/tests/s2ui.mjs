// Stage 2 UI test, played with real taps (phone: touch, PC: mouse), with screenshots for the previews:
// 3.1 save archived on first open + archive page + 3.1 import kept as archive; the two tutorials end to end
// (Extractor, Storage, beam); removing a beam by tapping it; Guides replay. Usage: node s2ui.mjs <gameDir> <outDir>
import { serve, browser, open } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const V1 = JSON.stringify({ v: 1, ver: '3.1.2', cr: 4321, pop: 123, stage: 2, t: 3600, when: 1765000000000, pl: [0, 1, 2, 3, 4, 5].map(i => ({ grid: [], size: 8, col: i === 0, stock: 0, scan: null })) });
for (const dev of ['phone', 'pc']) {
  const touch = dev === 'phone';
  const { ctx, p } = await open(b, url, dev, { before: `if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.clear();localStorage.setItem('starcolony_save',${JSON.stringify(V1)})}` });
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(250) };
  const tapEl = async sel => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'center' }); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }, sel); if (!r) return false; await tap(r.x, r.y); return true };
  const tapTile = async i => { const r = await p.evaluate(i => { const q = tileRect(i); return { x: q.left + q.width / 2, y: q.top + q.height * .6 } }, i); await tap(r.x, r.y) };
  const shot = async n => p.screenshot({ path: `${out}/${dev}-${n}.png` });
  // --- fresh start with a 3.1 save on the device ---
  const a = await p.evaluate(() => ({ arch: localStorage.getItem('starcolony_save_31'), btn: document.getElementById('bStart').textContent, newShown: getComputedStyle(document.getElementById('bNew')).display !== 'none', v: S.v }));
  check(dev, '3.1 save archived on first open, New game only', !!a.arch && JSON.parse(a.arch).cr === 4321 && !a.newShown && a.v === 3, JSON.stringify({ btn: a.btn, newShown: a.newShown }));
  await p.evaluate(() => { S.music = false; S.sfx = false; window.__intro.t = 10; window.__SC.tutGap = 0 });   /* the pause between guides is tested in s24wrap */ await p.waitForTimeout(300);
  await tapEl('#bStart'); await p.waitForTimeout(800);
  await shot('1-whatsnew');
  await tapEl('#inSkip'); await p.waitForTimeout(700);
  await p.waitForTimeout(800); await p.evaluate(() => { const b = document.querySelector('#modal [data-close],#modal .btn.g'); b && b.click() }); await p.waitForTimeout(2200);
  check(dev, 'Old save key now holds the 3.5 colony; archive kept', await p.evaluate(() => { save(); return JSON.parse(localStorage.getItem('starcolony_save')).v === SAVE_V && JSON.parse(localStorage.getItem('starcolony_save_31')).cr === 4321 }));
  await p.evaluate(() => { S.cr = 600; S.mi = 80; S.nextEv = 1e9 });
  // --- tutorial 1: first Extractor ---
  check(dev, 'Extractor guide appears', await p.evaluate(() => !!window.__SC.v35.tut && window.__SC.v35.tut.id === 'extractor'));
  await p.waitForTimeout(400); await shot('2-guide-extractor');
  await tapEl('.bb[data-t="ext"]'); await p.waitForTimeout(500);
  check(dev, 'Guide moved to step 2 after picking the card', await p.evaluate(() => window.__SC.v35.tut && window.__SC.v35.tut.k === 1));
  await shot('3-guide-deposit');
  const dep = await p.evaluate(() => { const L = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if (isDepo(0, x, y) && !P().grid[y * MW + x]) L.push(y * MW + x); return L });
  await tapTile(dep[0]); await p.waitForTimeout(600);
  check(dev, 'Extractor built by tapping the deposit', await p.evaluate(i => P().grid[i] && P().grid[i].t === 'ext', dep[0]));
  await shot('4-guide-storage');
  await tapEl('#tutNext'); await p.waitForTimeout(400);
  check(dev, 'Extractor guide finished and saved', await p.evaluate(() => !window.__SC.v35.tut && S.tut.extractor === 1));
  // --- build a Storage next to it by tapping ---
  const spot = await p.evaluate(i => { const [x, y] = tileXY(i); for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [0, -2]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < P().size && Y < P().size && !P().grid[Y * MW + X] && !isDepo(0, X, Y)) return Y * MW + X } }, dep[0]);
  await p.evaluate(() => { sel = null }); await tapEl('.bb[data-t="store"]'); await tapTile(spot); await p.waitForTimeout(400);
  check(dev, 'Storage built by tapping', await p.evaluate(i => P().grid[i] && P().grid[i].t === 'store', spot));
  await p.evaluate(() => { sel = null; renderBuild() });
  // --- tutorial 2: first beam ---
  await p.waitForTimeout(1600);
  check(dev, 'Beam guide appears', await p.evaluate(() => !!window.__SC.v35.tut && window.__SC.v35.tut.id === 'beam'));
  await shot('5-guide-beam');
  await tapTile(dep[0]); await p.waitForTimeout(700);
  check(dev, 'Tapping the Extractor opens its window (step 2)', await p.evaluate(() => document.getElementById('modal').style.display === 'flex' && window.__SC.v35.tut && window.__SC.v35.tut.k === 1));
  await shot('6-guide-beam-button');
  await tapEl('#tBeam'); await p.waitForTimeout(500);
  check(dev, 'Beam button enters beam mode (step 3)', await p.evaluate(() => !!window.__SC.v35.beamMode && window.__SC.v35.tut && window.__SC.v35.tut.k === 2));
  await shot('7-beam-mode');
  await tapTile(spot); await p.waitForTimeout(500);
  check(dev, 'Tapping the Storage links the beam; guide done', await p.evaluate(() => S.beams.length === 1 && !window.__SC.v35.tut && S.tut.beam === 1));
  // let crystals flow at 3x speed and catch a spark
  await p.evaluate(() => { speed = 3; renderBottom() }); await p.waitForTimeout(9000);
  check(dev, 'Crystals flowed into Storage (Lunar Quartz up)', await p.evaluate(() => S.lq > 0), await p.evaluate(() => 'lq ' + S.lq.toFixed(1)));
  await p.evaluate(() => { window.__SC.zoomBy(1) }); await p.waitForTimeout(300);
  await p.waitForFunction(() => { const b = S.beams[0]; return b && wt - (b._t ?? -99) > .15 && wt - (b._t ?? -99) < .45 }, null, { timeout: 8000 }).catch(() => { });
  await shot('8-beam-running');
  // --- the building window shows the beam ---
  await tapTile(dep[0]); await p.waitForTimeout(600); await shot('9-extractor-window');
  check(dev, 'Extractor window lists the beam and the deposit', await p.evaluate(() => /Beams 1 \/ 1/.test(document.getElementById('mbox').textContent) && /Deposit/.test(document.getElementById('mbox').textContent)));
  await p.evaluate(() => closeModal());
  // --- remove the beam by tapping its arc ---
  const mid = await p.evaluate(() => { window.__SC.v35.reindex(); const C = beamCurve(S.beams[0]), P0 = qpt(C, .5), r = wc.getBoundingClientRect(); return { x: r.left + (view.ox + P0.x * view.s) * r.width / wc.width, y: r.top + (view.oy + P0.y * view.s) * r.height / wc.height } });
  await tap(mid.x, mid.y); await p.waitForTimeout(600);
  const bw = await p.evaluate(() => document.getElementById('modal').style.display === 'flex' && /Beam/.test(document.querySelector('#mbox h2').textContent));
  await shot('10-beam-window');
  check(dev, 'Tapping a beam opens its window', bw);
  await tapEl('#bmDel'); await p.waitForTimeout(300);
  check(dev, 'Remove beam works', await p.evaluate(() => S.beams.length === 0));
  // --- Menu: Guides replay and the 3.1 archive ---
  await tapEl('#bMenu'); await p.waitForTimeout(600); await tapEl('#mGuide'); await p.waitForTimeout(600); await shot('11-guides');
  await tapEl('[data-tut="beam"]'); await p.waitForTimeout(600);
  check(dev, 'Guides: replay starts the guide', await p.evaluate(() => window.__SC.v35.tut && window.__SC.v35.tut.id === 'beam'));
  await tapEl('#tutSkip'); await p.waitForTimeout(300);
  await tapEl('#bMenu'); await p.waitForTimeout(600); await tapEl('#mArch'); await p.waitForTimeout(600); await shot('12-archive');
  const code = await p.evaluate(() => (document.getElementById('aCode') || {}).value || '');
  check(dev, '3.1 archive page offers its save code', code.startsWith('SC31:') && JSON.parse(decodeURIComponent(escape(atob(code.slice(5))))).cr === 4321);
  // --- importing a 3.1 code keeps it as the archive, the 3.5 colony stays ---
  await p.evaluate(() => { localStorage.removeItem('starcolony_save_31'); closeModal() });
  await p.evaluate(code => { importSave(); document.getElementById('iCode').value = code }, code); await p.waitForTimeout(600);
  await tapEl('#iGo'); await p.waitForTimeout(400);
  check(dev, 'Importing a 3.1 code saves it as the archive, keeps the 3.5 colony', await p.evaluate(() => !!localStorage.getItem('starcolony_save_31') && S.v === SAVE_V && count('ext') === 1 && /3\.1 archive/.test(document.getElementById('iPrev').textContent)));
  check(dev, 'No page errors', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
