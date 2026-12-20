// Phone video v2 for the devlog (Boss, 17 Dec 2026): ~20 s, portrait phone 390x844 at 3x, scaled to 1080 wide, the
// normal phone UI, a small touch circle on each tap, with the game's own sound. No game code changed; the game runs
// from the dev open-world start in a fresh headless browser (never a real save; saving is switched off).
// Frames are stepped by hand (a stand-in requestAnimationFrame, performance.now and CSS animations on the same clock),
// so the clip is smooth however slow the capture is. Sound: every tone the game plays is logged with its frame, then
// the game's own synth code (js/engine.js AUDIO) renders the sound effects and the music offline, in step with the frames.
//   1  phone-v2-1-planet.mp4    a new planet: the ship launches, the planet is revealed (0-3 s)
//   2  phone-v2-2-explore.mp4   the astronaut in thick mist, close up, clearing it; Explore off: it sits, "zzz" (3-8 s)
//   3  phone-v2-3-colony.mp4    zoom out onto the busy colony, beams running (8-13 s)
//   4  phone-v2-4-stage.mp4     a stage-up: big pixel title, fireworks, what unlocked (13-18 s)
//   5  phone-v2-5-wide.mp4      a wide colony view (18-20 s)
//   phone-v2-full.mp4           all of it
// Usage: node phonevid2.mjs <gameDir> <outDir>   (outDir: dev/devlog, not in git)
import { serve, browser } from './s2lib.mjs'; import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path';
const [root, outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const tmp = path.join(outDir, '_pframes2'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const { srv, url } = await serve(root); const b = await browser();
const RAF = `(()=>{const r=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance);window.__fr=[];window.__manual=false;window.__t=0;
 performance.now=()=>window.__manual?window.__t:pn();
 window.requestAnimationFrame=cb=>{if(window.__manual){window.__fr.push(cb);return 1}return r(cb)};
 window.__step=ms=>{window.__t+=ms;
  for(const a of document.getAnimations()){if(a.__v===undefined){a.__v=window.__t-(a.currentTime||0);a.pause()}try{a.currentTime=window.__t-a.__v}catch(e){}}
  const q=window.__fr;window.__fr=[];for(const f of q)try{f(window.__t)}catch(e){console.error(e)}}})()`;
const QUIET = `#toast,#tutBox,#dwarn,.tutHi{display:none!important}
#tch{position:fixed;inset:0;pointer-events:none;z-index:99999}#tch i{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.95);background:rgba(255,255,255,.28);box-shadow:0 0 6px rgba(0,0,0,.45);transform:translate(-50%,-50%)}`;
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
await p.addInitScript(RAF); await p.goto(url); await p.waitForTimeout(600);
// the dev open world, everything quiet, no saving; sound effects logged (not played) as tones with their frame
await p.evaluate(() => { save = () => {}; const s = devOpen(); reindex(); window.__SC.S = s; s.stage = 6; s.music = false; s.sfx = true; s.nextEv = 1e12; s.vNext = 1e12; s.trT = 1e12;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1; window.__SC.chQuiet = true; if (window.__SC.ch) s.chap = Math.max(s.chap, window.__SC.ch.chNow()); s.seen = window.GAME_VERSION; s.cur = 0; s.t = Math.ceil(s.t / 240) * 240 + 225;   // daytime all through
  window.__intro.t = 10; document.getElementById('bStart').click() });
await p.waitForTimeout(1500);
const setup = await p.evaluate(() => { closeModal(); document.getElementById('toast').innerHTML = ''; save = () => {};
  window.__tones = []; window.__F = -1; AC = { state: 'off', currentTime: 0 }; S.sfx = true; S.music = false;
  tone = (...a) => { if (window.__F >= 0) window.__tones.push([window.__F, ...a.slice(0, 6)]) };
  // a happy colony: as many colonists as jobs (no unemployment), and Parks / Med Bays until happiness heads for 80%
  let c = calc(); S.pop = Math.floor(Math.min(S.pop, c.jobs * .97, c.cap * .95)); let n = 0;
  while (hapTerms(calc(), 1, false).target < 80 && n < 40) { if (devPut(0, n % 2 ? 'park' : 'med', 3) === null) break; n++ }
  c = calc(); S.pop = Math.floor(Math.min(S.pop, c.jobs * .97, c.cap * .95)); const H = hapTerms(calc(), S._r ?? 1, false); S.hap = H.target; reindex(); renderAll();
  // the planet to colonize: the first visible tab not colonized yet; enough to pay for the ship
  const pi = PLANETS.findIndex((q, i) => !S.pl[i].col && q.cost && document.querySelector(`.pl[data-p="${i}"]`)); const pc = shipCost(PLANETS[pi]); for (const k in pc) S[k] = Math.max(S[k] || 0, pc[k] * 2);
  return { pi, placed: n, hap: Math.round(S.hap), target: H }
});
await p.addStyleTag({ content: QUIET });
await p.evaluate(() => { window.__t = performance.now(); window.__manual = true;
  const d = document.createElement('div'); d.id = 'tch'; document.body.appendChild(d); window.__taps = [];
  window.__tap = (x, y) => window.__taps.push({ x, y, a: 0 });
  window.__tchDraw = () => { d.innerHTML = ''; for (const t of window.__taps) { const k = t.hold ? 0 : t.a / 12, r = 34 + 16 * k; const e = document.createElement('i'); e.style.cssText = `left:${t.x}px;top:${t.y}px;width:${r}px;height:${r}px;opacity:${(1 - k) * .95}`; d.appendChild(e); t.a++ }
    window.__taps = window.__taps.filter(t => t.hold || t.a <= 12) } });
const step = (n = 1) => p.evaluate(n => { for (let k = 0; k < n; k++) window.__step(1000 / 30) }, n);
await step(240);                                       // 8 s of play: beams and labels settle
let F = 0; const scenes = [];
async function frame() { await p.evaluate(F => { window.__F = F; window.__tchDraw() }, F); await step(); await p.screenshot({ path: path.join(tmp, `f${String(F).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 }); F++ }
const center = sel => p.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel);
const tap = async (x, y) => { await p.evaluate(([x, y]) => window.__tap(x, y), [x, y]); await p.touchscreen.tap(x, y) };
const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const cam = (z, cx, cy) => p.evaluate(([z, cx, cy]) => { view.z = z; view.cx = cx; view.cy = cy; clampView() }, [z, cx, cy]);
const camNow = () => p.evaluate(() => [view.z, view.cx, view.cy]);
// camera moves: log-zoom and position eased between two views
const camLerp = (a, b, e) => cam(Math.exp(Math.log(a[0]) + (Math.log(b[0]) - Math.log(a[0])) * e), a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e);
// views worked out in the page: the busy part of the colony (where its beams run) and the whole colony
const V = await p.evaluate(() => { reindex(); const L = zoomSteps(), pl = S.pl[0]; let sx = 0, sy = 0, n = 0, x0 = 99, y0 = 99, x1 = 0, y1 = 0;
  for (const bm of S.beams) { const f = IX[bm.f], t = IX[bm.t]; for (const e of [f, t]) { if (!e || e.pi !== 0) continue; const [x, y] = tileXY(e.i); sx += x; sy += y; n++ } }
  pl.grid.forEach((g, i) => { if (!g) return; const [x, y] = tileXY(i); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) });
  // zoom where k tiles fill the width of the screen
  const zFor = k => { const z0 = view.z; view.z = 1; clampView(); const r = tileRect(0), w1 = r.width; view.z = z0; clampView(); return Math.max(L[0], Math.min(L[L.length - 1], innerWidth / (k * w1))) };
  const bx = n ? sx / n : 20, by = n ? sy / n : 20;
  const X = [], Y = []; pl.grid.forEach((g, i) => { if (!g) return; const [x, y] = tileXY(i); X.push(x); Y.push(y) }); X.sort((a, b) => a - b); Y.sort((a, b) => a - b); const q = (A, f) => A[Math.floor(A.length * f)], mx = q(X, .5), my = q(Y, .5), wx = q(X, .9) - q(X, .1) + 3;
  return { L, busy: [zFor(10), bx * TS + TS / 2, TOP + by * TS + TS / 2], wide: [zFor(Math.max(13, wx)), (mx + .5) * TS, TOP + (my + .5) * TS], box: [x0, y0, x1, y1], mid: [mx, my, wx], n } });

// ---- 1: a new planet: tap its tab, Launch ship; the rocket rises and the planet is revealed ----
await p.evaluate(pi => document.querySelector(`.pl[data-p="${pi}"]`).scrollIntoView({ inline: 'center', block: 'nearest' }), setup.pi); await step(2);
const tab = await center(`.pl[data-p="${setup.pi}"]`);
scenes.push(F);
for (let k = 0; k < 90; k++) {
  if (k === 3) await tap(tab.x, tab.y);
  if (k === 22) { const c = await center('#cY'); await tap(c.x, c.y) }
  await frame() }
// ---- 2: the astronaut in thick mist, close up: Explore on, walk, the mist clears; Explore off: it sits ("zzz") ----
// back to Luna, behind the celebration (the new world opened in the view); the switch runs on real time
await p.evaluate(() => { const t = document.querySelector('.pl[data-p="0"]'); t.scrollIntoView({ inline: 'center', block: 'nearest' }); t.click() }); await p.waitForTimeout(900); await step(1);
await p.evaluate(() => { closeModal && document.getElementById('modal').style.display === 'flex' && closeModal() });
// an unexplored patch: the dev start has explored nearly all of Luna, so one empty stretch of ring ground (no buildings)
// gets its mist back in this test's state, the way a younger save looks; the astronaut walks out into it
const plan = await p.evaluate(() => { const W = window.__SC.world, X = window.__SC.explore, pl = S.pl[0]; let best = null;
  for (let k = 0; k < 16; k++) { const an = k / 16 * Math.PI * 2, ux = Math.cos(an), uy = Math.sin(an), cx = Math.round(20 + ux * 12), cy = Math.round(20 + uy * 12); let bad = 0, ok = 0;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= MW || y >= MW || W.ringOf(x, y) === 0) { bad += 3; continue } if (pl.grid[y * MW + x] || !X.walkable(0, x, y)) bad++; else ok++ }
    if (!best || bad < best.bad) best = { bad, ok, cx, cy, ux, uy } }
  const a = fogA(0).slice(); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = best.cx + i, y = best.cy + j; if (x < 0 || y < 0 || x >= MW || y >= MW || W.ringOf(x, y) === 0 || pl.grid[y * MW + x]) continue; a[y * MW + x] = 0 } fogSave(0, a);
  const sx = Math.round(best.cx - best.ux * 6.5), sy = Math.round(best.cy - best.uy * 6.5), T = []; for (let k = 3; k >= 0; k--) { const x = Math.round(best.cx + best.ux * k), y = Math.round(best.cy + best.uy * k); if (X.walkable(0, x, y)) T.push([x, y]) }
  pl.astro = { x: sx, y: sy }; const A = X.astFor(0); if (A) { A.x = sx; A.y = sy; A.path = [] } return { from: [sx, sy], T, patch: best, mist: W.mistAt(0, best.cx, best.cy) } });
scenes.push(F);
const bExp = await center('#bExpl'); let zA;
for (let k = 0; k < 150; k++) {
  if (k === 0) zA = await p.evaluate(f => { const L = zoomSteps(); view.z = L[Math.max(0, L.length - 3)]; view.cx = f[0] * TS + TS / 2; view.cy = TOP + f[1] * TS + TS / 2; clampView(); return [L[Math.max(0, L.length - 3)], L[L.length - 2]] }, plan.from);   // behind the celebration
  if (k === 2) await tap(195, 300);                                                    // tap anywhere: the celebration closes
  if (k === 10) await tap(bExp.x, bExp.y);                                             // Explore on
  if (k === 22) { for (const t of plan.T) { const pt = await p.evaluate(([x, y]) => { const r = tileRect(y * MW + x); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, t);
      if (await p.evaluate(([x, y]) => window.__SC.explore.walkTo(x, y), t)) { await p.evaluate(([x, y]) => window.__tap(x, y), [Math.min(370, Math.max(20, pt.x)), Math.min(700, Math.max(160, pt.y))]); plan.walk = t; break } } }
  if (k === 118) await tap(bExp.x, bExp.y);                                            // Explore off: it sits down
  // the camera follows the astronaut and closes in
  await p.evaluate(([k, zA]) => { const A = window.__SC.explore.astFor(0); if (!A) return; const e = Math.min(1, k / 100), z = Math.exp(Math.log(zA[0]) + (Math.log(zA[1]) - Math.log(zA[0])) * (e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2));
    view.z = z; view.cx += (A.x * TS + TS / 2 - view.cx) * .12; view.cy += (TOP + A.y * TS + TS / 2 - view.cy) * .12; clampView() }, [k, zA]);
  await frame() }
// ---- 3: zoom out onto the busy colony, beams running ----
scenes.push(F); let c0;
for (let k = 0; k < 150; k++) {
  if (k === 0) c0 = await camNow();
  if (k >= 4 && k <= 110) await camLerp(c0, V.busy, ease((k - 4) / 106));
  await frame() }
// ---- 4: a stage-up: Galactic Hub (the real stage-up: the requirements are met, so checkProgress celebrates) ----
scenes.push(F); let stg;
for (let k = 0; k < 150; k++) {
  if (k === 2) stg = await p.evaluate(() => { S.stage = 5; checkProgress(); if (S.stage !== 6) { S.stage = 6; celebrateStage(6); return 'forced' } return 'checkProgress' });
  if (k === 140) await cam(...V.wide);                                                  // behind the celebration
  if (k === 144) await tap(195, 300);
  await frame() }
// ---- 5: a wide colony view ----
scenes.push(F);
for (let k = 0; k < 60; k++) { await camLerp(V.wide, [V.wide[0] * .93, V.wide[1], V.wide[2]], ease(k / 59)); await frame() }
scenes.push(F);
const fin = await p.evaluate(() => { const A = window.__SC.explore.astFor(0); return { ast: A && A.state, hap: Math.round(S.hap), stage: S.stage, celeb: !!document.getElementById('celeb') } });
const tones = await p.evaluate(() => window.__tones);
await ctx.close(); console.log('setup', JSON.stringify(setup), 'plan', JSON.stringify(plan), 'views', JSON.stringify(V), 'stage-up', stg, 'end', JSON.stringify(fin), 'tones', tones.length, 'errors', errs.join(' | ') || 'none');

// ---- sound: the game's synth (engine.js AUDIO section) rendered offline: music under, the logged effects on their frames ----
const eng = fs.readFileSync(path.join(root, 'js/engine.js'), 'utf8'), a0 = eng.indexOf('// ================= AUDIO'), a1 = eng.indexOf('// ================= SPACE BACKGROUND');
const AUDIO = eng.slice(a0, a1).replace('const t=AC.currentTime+w,', 'const t=window.__T0+w,').replace(/document\.addEventListener\('pointerdown'[^\n]*\n/, '');
// ---- encoding: MP4 (H.264 + AAC) by Chrome's MediaRecorder, 1080 wide; frames decoded a few ahead so it keeps 30 fps ----
fs.writeFileSync(path.join(tmp, 'index.html'), '<!doctype html><title>frames</title>'); const fsrv = await serve(tmp);
const eb = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
async function encode(name, from, to) {
  const c2 = await eb.newContext(), q = await c2.newPage(); await q.goto(fsrv.url);
  const r = await q.evaluate(async ([from, to, AUDIO, tones]) => {
    // the soundtrack for this stretch, rendered offline by the game's own code
    const dur = (to - from) / 30 + .5, sr = 48000; const S = { sfx: true, music: true }; window.S = S;
    const mk = new Function('S', 'OAC', AUDIO + `;AC=OAC;const m=AC.createGain();m.gain.value=.8;m.connect(AC.destination);musG=AC.createGain();musG.gain.value=.32;musG.connect(m);sfxG=AC.createGain();sfxG.gain.value=.5;sfxG.connect(m);
      const d=AC.createDelay(1);d.delayTime.value=MSP*1.5;const fb=AC.createGain();fb.gain.value=.32;const wet=AC.createGain();wet.gain.value=.45;arpBus=AC.createGain();arpBus.connect(musG);arpBus.connect(d);d.connect(fb).connect(d);d.connect(wet).connect(musG);
      return {tone,mstep,MSP,setStep:n=>{mStep=n}}`);
    const oac = new OfflineAudioContext(2, Math.ceil(dur * sr), sr), A = mk(S, oac);
    A.setStep(32 + Math.round(from / 30 / A.MSP)); for (let t = .02; t < dur; t += A.MSP) A.mstep(t);   // the music, as if it had been playing all along
    for (const [f, ...a] of tones) if (f >= from && f < to) { window.__T0 = (f - from) / 30 + .02; A.tone(...a) }
    const buf = await oac.startRendering();
    const load = k => fetch(`f${String(k).padStart(4, '0')}.jpg`).then(r => r.blob()).then(createImageBitmap);
    const first = await load(from), W = 1080, H = Math.round(first.height * 1080 / first.width / 2) * 2, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(first, 0, 0, W, H);
    const ac = new AudioContext({ sampleRate: sr }); await ac.resume(); const dst = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = buf; src.connect(dst);
    const mime = ['video/mp4;codecs=avc1.640033,mp4a.40.2', 'video/mp4;codecs=avc1.4d0033,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m));
    const st = c.captureStream(0), tr = st.getVideoTracks()[0], ms = new MediaStream([tr, ...dst.stream.getAudioTracks()]);
    const rec = new MediaRecorder(ms, { mimeType: mime, videoBitsPerSecond: 14e6, audioBitsPerSecond: 160000 }), ch = []; rec.ondataavailable = e => ch.push(e.data);
    const done = new Promise(ok => rec.onstop = ok); const Q = new Map(); for (let k = from; k < Math.min(to, from + 10); k++) Q.set(k, load(k));
    rec.start(); src.start(); const t0 = performance.now(); let late = 0;
    for (let k = from; k < to; k++) { const bm = await Q.get(k); Q.delete(k); if (k + 10 < to) Q.set(k + 10, load(k + 10));
      const due = t0 + (k - from) * 1000 / 30; const w = due - performance.now(); if (w > 0) await new Promise(ok => setTimeout(ok, w)); else late++;
      x.drawImage(bm, 0, 0, W, H); bm.close(); tr.requestFrame() }
    await new Promise(ok => setTimeout(ok, 1000 / 30)); rec.stop(); src.stop(); await done; const bl = new Blob(ch, { type: 'video/mp4' });
    return { mime, late, W, H, peak: Math.max(...buf.getChannelData(0).filter((_, i) => i % 97 === 0).map(Math.abs)), b64: await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(bl) }) } }, [from, to, AUDIO, tones]);
  const f = path.join(outDir, name + '.mp4'); fs.writeFileSync(f, Buffer.from(r.b64, 'base64')); await c2.close();
  console.log(f, (fs.statSync(f).size / 1048576).toFixed(1) + ' MB', `${r.W}x${r.H}`, to - from, 'frames', ((to - from) / 30).toFixed(1) + ' s', r.mime, 'late frames', r.late, 'audio peak', r.peak.toFixed(2)) }
const N = ['1-planet', '2-explore', '3-colony', '4-stage', '5-wide'];
for (let i = 0; i < 5; i++) await encode('phone-v2-' + N[i], scenes[i], scenes[i + 1]);
await encode('phone-v2-full', scenes[0], scenes[5]);
for (const k of [10, 30, 60, 89, 100, 130, 180, 230, 260, 330, 380, 400, 440, 500, 545, 599]) if (k < F) fs.copyFileSync(path.join(tmp, `f${String(k).padStart(4, '0')}.jpg`), path.join(outDir, `_v2check-${k}.jpg`));
fsrv.srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); await b.close(); await eb.close(); srv.close();
