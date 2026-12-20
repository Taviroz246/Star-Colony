// Phone video for the devlog (Boss, 17 Dec 2026): portrait phone 390x844 at 3x (1170x2532), the normal phone UI, a
// small touch circle where each tap lands. No game code changed; the game runs from the dev open-world start in a fresh
// headless browser (never a real save; saving is switched off). Frames are stepped by hand (a stand-in
// requestAnimationFrame), so the clip is smooth however slow the capture is.
//   1  phone-1-explore.mp4  tap Explore, tap the mist: the astronaut walks in and clears it (~3 s)
//   2  phone-2-colony.mp4   tap Explore off: it sits down ("zzz"); pinch out to the busy colony, beams running (~4 s)
//   3  phone-3-planet.mp4   tap another world's tab (Io, its vents) (~3 s)
//   phone-full.mp4          the three in one
// Usage: node phonevid.mjs <gameDir> <outDir>   (outDir: dev/devlog, not in git)
import { serve, browser } from './s2lib.mjs'; import fs from 'node:fs'; import path from 'node:path';
const [root, outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const tmp = path.join(outDir, '_pframes'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const { srv, url } = await serve(root); const b = await browser();
const RAF = `(()=>{const r=window.requestAnimationFrame.bind(window);window.__fr=[];window.__manual=false;window.__t=0;
 window.requestAnimationFrame=cb=>{if(window.__manual){window.__fr.push(cb);return 1}return r(cb)};
 window.__step=ms=>{window.__t+=ms;const q=window.__fr;window.__fr=[];for(const f of q)try{f(window.__t)}catch(e){console.error(e)}}})()`;
const QUIET = `#toast,#tutBox,#dwarn,.tutHi,#celeb{display:none!important}
#tch{position:fixed;inset:0;pointer-events:none;z-index:99999}#tch i{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.95);background:rgba(255,255,255,.28);box-shadow:0 0 6px rgba(0,0,0,.45);transform:translate(-50%,-50%)}`;
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
await p.addInitScript(RAF); await p.goto(url); await p.waitForTimeout(600);
// the dev open world, all rings open (the outer ones still in mist), everything quiet, no saving
await p.evaluate(() => { save = () => {}; const s = devOpen(); reindex(); window.__SC.S = s; s.stage = 6; s.music = false; s.sfx = false; s.nextEv = 1e12; s.vNext = 1e12; s.trT = 1e12;
  s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1; window.__SC.chQuiet = true; if (window.__SC.ch) s.chap = Math.max(s.chap, window.__SC.ch.chNow()); s.seen = window.GAME_VERSION; s.cur = 0; s.t = Math.ceil(s.t / 240) * 240 + 228;   // daytime all through
  window.__intro.t = 10; document.getElementById('bStart').click() });
await p.waitForTimeout(1500); await p.evaluate(() => { closeModal(); document.getElementById('toast').innerHTML = ''; save = () => {} }); await p.addStyleTag({ content: QUIET });
await p.evaluate(() => { window.__t = performance.now(); window.__manual = true;
  const d = document.createElement('div'); d.id = 'tch'; document.body.appendChild(d); window.__taps = [];
  // touch circles: a tap grows and fades over 12 frames; a held finger (pinch) stays until let go
  window.__tap = (x, y) => window.__taps.push({ x, y, a: 0 });
  window.__tchDraw = () => { d.innerHTML = ''; for (const t of window.__taps) { const k = t.hold ? 0 : t.a / 12, r = 34 + 16 * k; const e = document.createElement('i'); e.style.cssText = `left:${t.x}px;top:${t.y}px;width:${r}px;height:${r}px;opacity:${(1 - k) * .95}`; d.appendChild(e); t.a++ }
    window.__taps = window.__taps.filter(t => t.hold || t.a <= 12) } });
const step = (n = 1) => p.evaluate(n => { for (let k = 0; k < n; k++) window.__step(1000 / 30) }, n);
await step(240);                                       // 8 s of play: beams and labels settle
let F = 0; const scenes = [];
async function frame() { await p.evaluate(() => window.__tchDraw()); await step(); await p.screenshot({ path: path.join(tmp, `f${String(F).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 }); F++ }
const center = sel => p.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel);
const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;

// ---- 1: Explore, walk into the mist ----
// the astronaut stands 3 tiles out from the nearest mist, then walks 6 tiles in
const plan = await p.evaluate(() => { const W = window.__SC.world, X = window.__SC.explore, pl = S.pl[0]; const a = pl.astro || { x: 20, y: 20 };
  const X2 = window.__SC.explore, C = [];
  for (let y = 2; y < 38; y++) for (let x = 2; x < 38; x++) { if (!W.fogged(0, x, y) || !ringOpen(W.ringOf(x, y)) || !X2.walkable(0, x, y)) continue; C.push({ x, y, d: Math.hypot(x - a.x, y - a.y) }) }
  C.sort((p, q) => p.d - q.d);   // the start is on the colony side, so it walks outward into the mist
  let best = null, st = null;
  for (const c of C) { let s0 = null; for (let y = c.y - 4; y <= c.y + 4; y++) for (let x = c.x - 4; x <= c.x + 4; x++) { const d = Math.hypot(x - c.x, y - c.y); if (d < 1.5 || d > 4.5 || Math.hypot(x - 20, y - 20) >= Math.hypot(c.x - 20, c.y - 20) - 1 || W.fogged(0, x, y) || !X2.walkable(0, x, y) || pl.grid[y * MW + x]) continue; if (!s0 || d < s0.d) s0 = { x, y, d } }
    if (s0) { best = c; st = s0; break } }
  if (!st) return { none: C.length };
  const sx = st.x, sy = st.y, ux = (best.x - sx) / st.d, uy = (best.y - sy) / st.d;
  pl.astro = { x: sx, y: sy }; { const A = X2.astFor(0); if (A) { A.x = sx; A.y = sy; A.path = [] } }
  const T = []; for (let k = 7; k >= 2; k--) { const x = Math.round(best.x + ux * k), y = Math.round(best.y + uy * k); if (X2.walkable(0, x, y)) T.push([x, y]) } const tx = T[0][0], ty = T[0][1];
  const L = zoomSteps(); view.z = L[Math.max(0, L.length - 2)]; view.cx = sx * TS + TS / 2; view.cy = TOP + sy * TS + TS / 2; clampView(); return { from: [sx, sy], mist: [best.x, best.y], to: [tx, ty], T } });
await step(3);
const bExp = await center('#bExpl');
scenes.push(F); for (let k = 0; k < 90; k++) {
  if (k === 6) { await p.evaluate(([x, y]) => window.__tap(x, y), [bExp.x, bExp.y]); await p.touchscreen.tap(bExp.x, bExp.y) }
  if (k >= 18 && !plan.walk) { plan.to = plan.T[0]; const pt = await p.evaluate(([x, y]) => { const r = tileRect(y * MW + x); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, plan.to);
    await p.evaluate(([x, y]) => window.__tap(x, y), [pt.x, pt.y]); for (const t of plan.T) { plan.walk = await p.evaluate(([x, y]) => window.__SC.explore.walkTo(x, y), t); if (plan.walk) { plan.to = t; plan.at = k; break } } if (!plan.walk && k === 18) console.log("walk failed", JSON.stringify(plan)) }
  await frame() }
// ---- 2: Explore off (it sits, "zzz"), pinch out to the colony ----
const busy = await p.evaluate(() => { reindex(); let sx = 0, sy = 0, n = 0; for (const bm of S.beams) { const f = IX[bm.f]; if (!f || f.pi !== 0) continue; const [x, y] = tileXY(f.i); sx += x; sy += y; n++ } return { x: n ? sx / n : 20, y: n ? sy / n : 20, n } });
scenes.push(F); let z0, c0;
for (let k = 0; k < 120; k++) {
  if (k === 4) { await p.evaluate(([x, y]) => window.__tap(x, y), [bExp.x, bExp.y]); await p.touchscreen.tap(bExp.x, bExp.y) }
  if (k === 34) { [z0, c0] = await p.evaluate(() => [view.z, [view.cx, view.cy]]); await p.evaluate(() => { window.__taps.push({ x: 195 - 120, y: 430 - 150, hold: 1 }, { x: 195 + 120, y: 430 + 150, hold: 1 }) }) }
  if (k >= 34 && k <= 94) { const e = ease((k - 34) / 60);
    await p.evaluate(([e, z0, c0, bx, by]) => { const L = zoomSteps(), z1 = Math.max(L[0], 2.7); view.z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * e); view.cx = c0[0] + (bx * TS + TS / 2 - c0[0]) * e; view.cy = c0[1] + (TOP + by * TS + TS / 2 - c0[1]) * e; clampView();
      const T = window.__taps.filter(t => t.hold), s = 1 - .7 * e; if (T.length === 2) { T[0].x = 195 - 120 * s; T[0].y = 430 - 150 * s; T[1].x = 195 + 120 * s; T[1].y = 430 + 150 * s } }, [e, z0, c0, busy.x, busy.y]) }
  if (k === 95) await p.evaluate(() => { window.__taps = window.__taps.filter(t => !t.hold) });
  await frame() }
// ---- 3: another world: Io and its vents ----
await p.evaluate(() => document.querySelector('.pl[data-p="3"]').scrollIntoView({ inline: 'center', block: 'nearest' })); await step(2);
const tab = await center('.pl[data-p="3"]');
scenes.push(F); let io;
for (let k = 0; k < 90; k++) {
  if (k === 8) { await p.evaluate(([x, y]) => window.__tap(x, y), [tab.x, tab.y]); await p.touchscreen.tap(tab.x, tab.y); await p.waitForTimeout(700) }   // the switch runs on real time
  if (k === 10) io = await p.evaluate(() => { if (S.cur !== 3) console.error('planet switch did not happen: cur ' + S.cur); let vx = 0, vy = 0, n = 0; const p = S.pl[3]; for (let i = 0; i < MW * MW; i++) if (isVent(3, i)) { const [x, y] = tileXY(i); vx += x; vy += y; n++ } return { cur: S.cur, n, x: n ? vx / n : 20, y: n ? vy / n : 20, z: view.z, c: [view.cx, view.cy] } });
  if (k >= 12 && k <= 80 && io) { const e = ease((k - 12) / 68); await p.evaluate(([e, io]) => { const L = zoomSteps(), z1 = Math.min(L[L.length - 1], io.z * 1.9); view.z = Math.exp(Math.log(io.z) + (Math.log(z1) - Math.log(io.z)) * e); view.cx = io.c[0] + (io.x * TS + TS / 2 - io.c[0]) * e * .6; view.cy = io.c[1] + (TOP + io.y * TS + TS / 2 - io.c[1]) * e * .6; clampView() }, [e, io]) }
  await frame() }
scenes.push(F);
const ast = await p.evaluate(() => { const A = window.__SC.explore.astFor(0); return A && [A.state, Math.round(A.x), Math.round(A.y)] });
await ctx.close(); console.log('plan', JSON.stringify(plan), 'busy', JSON.stringify(busy), 'io', JSON.stringify(io), 'astronaut', ast, 'errors', errs.join(' | ') || 'none');

// ---- encoding: MP4 (H.264) by Chrome's MediaRecorder, frames decoded a few ahead so it keeps 30 fps ----
fs.writeFileSync(path.join(tmp, 'index.html'), '<!doctype html><title>frames</title>'); const fsrv = await serve(tmp);
async function encode(name, from, to) {
  const c2 = await b.newContext(), q = await c2.newPage(); await q.goto(fsrv.url);   // a 404 page on the frames' server: the same origin for fetch
  const r = await q.evaluate(async ([from, to]) => {
    const load = k => fetch(`f${String(k).padStart(4, '0')}.jpg`).then(r => r.blob()).then(createImageBitmap);
    const first = await load(from), W = first.width & ~1, H = first.height & ~1, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(first, 0, 0);
    const mime = ['video/mp4;codecs=avc1.640033', 'video/mp4;codecs=avc1.4d0033', 'video/mp4;codecs=avc1.42E033', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m));
    const st = c.captureStream(0), tr = st.getVideoTracks()[0], rec = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 16e6 }), ch = []; rec.ondataavailable = e => ch.push(e.data);
    const done = new Promise(ok => rec.onstop = ok); const Q = new Map(); for (let k = from; k < Math.min(to, from + 10); k++) Q.set(k, load(k));
    rec.start(); const t0 = performance.now(); let late = 0;
    for (let k = from; k < to; k++) { const bm = await Q.get(k); Q.delete(k); if (k + 10 < to) Q.set(k + 10, load(k + 10));
      const due = t0 + (k - from) * 1000 / 30; const w = due - performance.now(); if (w > 0) await new Promise(ok => setTimeout(ok, w)); else late++;
      x.drawImage(bm, 0, 0); bm.close(); tr.requestFrame() }
    await new Promise(ok => setTimeout(ok, 1000 / 30)); rec.stop(); await done; const bl = new Blob(ch, { type: 'video/mp4' });
    return { mime, late, W, H, b64: await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(bl) }) } }, [from, to]);
  const f = path.join(outDir, name + '.mp4'); fs.writeFileSync(f, Buffer.from(r.b64, 'base64')); await c2.close();
  console.log(f, (fs.statSync(f).size / 1048576).toFixed(1) + ' MB', `${r.W}x${r.H}`, to - from, 'frames', ((to - from) / 30).toFixed(1) + ' s', r.mime, 'late frames', r.late) }
await encode('phone-1-explore', scenes[0], scenes[1]); await encode('phone-2-colony', scenes[1], scenes[2]); await encode('phone-3-planet', scenes[2], scenes[3]);
await encode('phone-full', scenes[0], scenes[3]);
for (const k of [0, 20, 60, 89, 100, 140, 200, 215, 260, 299]) if (k < F) fs.copyFileSync(path.join(tmp, `f${String(k).padStart(4, '0')}.jpg`), path.join(outDir, `_check-${k}.jpg`));
fsrv.srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); await b.close(); srv.close();
