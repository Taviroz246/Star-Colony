// Devlog captures (Stage 7), from the dev starts; no game code changed. Writes into <outDir> (dev/devlog):
//   a  title-phone.png                      the title screen at phone portrait size (390x844, 3x)
//   b  beam-luna.mp4 / beam-luna.gif        a Luna beam, Extractor -> Storage, crystals moving and its "+x/s" label
//   c  astronaut.mp4 / astronaut.gif        the astronaut exploring and clearing mist, sitting down in build mode
//                                            ("zzz"), waking and stretching back in Explore; close-up
//   d  rare-<n>-<planet>-<mineral>.png      a close-up of each of the 9 rare deposits (found, glowing)
//   e  overview-pc.png                      a clean 3.5 colony (open world), 1920x1080
// Frames are stepped by hand (a stand-in requestAnimationFrame), so the clips are smooth however slow the capture is.
// MP4: Chrome's MediaRecorder (H.264). GIF: the small encoder below (one 256-colour palette, LZW).
// Usage: node devlog.mjs <gameDir> <outDir> [a,b,c,d,e]
import { serve, browser } from './s2lib.mjs'; import fs from 'node:fs'; import path from 'node:path';
const [root, outDir, only] = process.argv.slice(2); const want = (only || 'a,b,c,d,e').split(',');
fs.mkdirSync(outDir, { recursive: true }); const tmp = path.join(outDir, '_frames');
const { srv, url } = await serve(root); const b = await browser();
const RAF = `(()=>{const r=window.requestAnimationFrame.bind(window);window.__fr=[];window.__manual=false;window.__t=0;
 window.requestAnimationFrame=cb=>{if(window.__manual){window.__fr.push(cb);return 1}return r(cb)};
 window.__step=ms=>{window.__t+=ms;const q=window.__fr;window.__fr=[];for(const f of q)try{f(window.__t)}catch(e){console.error(e)}}})()`;
const QUIET = `#toast,#tutBox,#dwarn,.tutHi,#celeb{display:none!important}`;
async function page(w, h, dpr, mobile = false) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()) }); await p.addInitScript(RAF); await p.goto(url); await p.waitForTimeout(500); return { ctx, p } }
// start a game from a dev start, everything quiet (no guides, events, visitors, chapter cards)
async function start(p, make) {
  await p.evaluate(make); await p.evaluate(() => { const s = S; s.music = false; s.sfx = false; s.nextEv = 1e9; s.vNext = 1e9; s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1;
    window.__SC.chQuiet = true; if (window.__SC.ch) s.chap = Math.max(s.chap, window.__SC.ch.chNow()); s.seen = window.GAME_VERSION; window.__intro.t = 10; document.getElementById('bStart').click() });
  await p.waitForTimeout(1200); await p.evaluate(() => { closeModal(); document.getElementById('toast').innerHTML = '' }); await p.addStyleTag({ content: QUIET });
  await p.evaluate(() => { window.__t = performance.now(); window.__manual = true }); await p.waitForTimeout(100) }
const step = (p, n = 1, ms = 1000 / 30) => p.evaluate(([n, ms]) => { for (let k = 0; k < n; k++) window.__step(ms) }, [n, ms]);
// frames: call fr(k) before frame k; each frame is one 30 fps step and one screenshot of the clip box
async function record(p, name, clip, n, fr) {
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  for (let k = 0; k < n; k++) { if (fr) await fr(k); await step(p); await p.screenshot({ path: path.join(tmp, `f${String(k).padStart(4, '0')}.png`), clip }) }
  fs.mkdirSync('out/devlog', { recursive: true }); for (const k of [0, n >> 2, n >> 1, (3 * n) >> 2, n - 1]) fs.copyFileSync(path.join(tmp, `f${String(k).padStart(4, '0')}.png`), `out/devlog/${name}-${k}.png`);
  await encode(name, n, clip) }
// ---- encoding, in a Chrome page on a server for the frames folder ----
async function encode(name, n, clip) {
  const fsrv = await serve(tmp), ctx = await b.newContext(), p = await ctx.newPage(); await p.goto(fsrv.url.replace('index.html', 'f0000.png'));
  await p.evaluate(async n => { window.F = await Promise.all([...Array(n)].map((_, k) => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = `f${String(k).padStart(4, '0')}.png` }))) }, n);
  const mp4 = await p.evaluate(async () => { const F = window.F, W = F[0].naturalWidth & ~1, H = F[0].naturalHeight & ~1, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(F[0], 0, 0);
    const st = c.captureStream(0), tr = st.getVideoTracks()[0], rec = new MediaRecorder(st, { mimeType: 'video/mp4;codecs=avc1.42E01F', videoBitsPerSecond: 6e6 }), ch = []; rec.ondataavailable = e => ch.push(e.data);
    const done = new Promise(ok => rec.onstop = ok); rec.start(); const t0 = performance.now();
    for (let k = 0; k < F.length; k++) { x.drawImage(F[k], 0, 0); tr.requestFrame(); const due = t0 + (k + 1) * 1000 / 30; await new Promise(ok => setTimeout(ok, Math.max(0, due - performance.now()))) }
    rec.stop(); await done; const bl = new Blob(ch, { type: 'video/mp4' }); return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(bl) }) });
  fs.writeFileSync(path.join(outDir, name + '.mp4'), Buffer.from(mp4, 'base64'));
  // GIF: every other frame (15 fps), one shared palette
  const gif = await p.evaluate(async () => { const F = window.F.filter((_, k) => k % 2 === 0), W = F[0].naturalWidth, H = F[0].naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    const px = F.map(f => { x.drawImage(f, 0, 0); return x.getImageData(0, 0, W, H).data });
    // palette: the 256 most used colours (5 bits a channel), from every 4th frame
    const cnt = new Uint32Array(32768); for (let k = 0; k < px.length; k += 4) { const d = px[k]; for (let i = 0; i < d.length; i += 8) cnt[(d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3]++ }
    const top = [...cnt.keys()].filter(k => cnt[k]).sort((a, b) => cnt[b] - cnt[a]).slice(0, 256); while (top.length < 256) top.push(0);
    const pal = top.map(k => [(k >> 10 & 31) * 8 + 4, (k >> 5 & 31) * 8 + 4, (k & 31) * 8 + 4]), near = new Int16Array(32768).fill(-1);
    const idx = k => { let v = near[k]; if (v >= 0) return v; const r = (k >> 10 & 31) * 8 + 4, g = (k >> 5 & 31) * 8 + 4, bl = (k & 31) * 8 + 4; let bd = 1e9; for (let j = 0; j < 256; j++) { const q = pal[j], d = (q[0] - r) ** 2 * 2 + (q[1] - g) ** 2 * 3 + (q[2] - bl) ** 2; if (d < bd) { bd = d; v = j } } near[k] = v; return v };
    const out = []; const w16 = v => out.push(v & 255, v >> 8 & 255);
    out.push(...[...'GIF89a'].map(ch => ch.charCodeAt(0))); w16(W); w16(H); out.push(0xF7, 0, 0); for (const q of pal) out.push(...q);
    out.push(0x21, 0xFF, 11, ...[...'NETSCAPE2.0'].map(ch => ch.charCodeAt(0)), 3, 1, 0, 0, 0);
    const tab = new Int16Array(4096 * 256);
    for (const d of px) { out.push(0x21, 0xF9, 4, 0, 7, 0, 0, 0); out.push(0x2C); w16(0); w16(0); w16(W); w16(H); out.push(0, 8);
      // LZW (as in omggif)
      const ix = new Uint8Array(W * H); for (let i = 0, j = 0; i < d.length; i += 4, j++) ix[j] = idx((d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3);
      const bytes = []; let cur = 0, nb = 0, size = 9, next = 258; tab.fill(-1);
      const emit = c => { cur |= c << nb; nb += size; while (nb >= 8) { bytes.push(cur & 255); cur >>>= 8; nb -= 8 } };
      emit(256); let code = ix[0];
      for (let i = 1; i < ix.length; i++) { const k = ix[i], key = code << 8 | k, v = tab[key]; if (v >= 0) { code = v; continue }
        emit(code); if (next === 4096) { emit(256); next = 258; size = 9; tab.fill(-1) } else { if (next >= 1 << size) size++; tab[key] = next++ } code = k }
      emit(code); emit(257); if (nb > 0) bytes.push(cur & 255);
      for (let i = 0; i < bytes.length; i += 255) { const s = bytes.slice(i, i + 255); out.push(s.length, ...s) } out.push(0) }
    out.push(0x3B); const bl = new Blob([new Uint8Array(out)]); return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(bl) }) });
  fs.writeFileSync(path.join(outDir, name + '.gif'), Buffer.from(gif, 'base64'));
  await ctx.close(); fsrv.srv.close(); console.log(name, 'mp4', (fs.statSync(path.join(outDir, name + '.mp4')).size / 1024).toFixed(0) + ' KB', 'gif', (fs.statSync(path.join(outDir, name + '.gif')).size / 1024).toFixed(0) + ' KB', clip.width + 'x' + clip.height, n + ' frames') }
// a box of w x h css px around the tile (x, y) on screen
const boxAt = (p, x, y, w, h) => p.evaluate(([x, y, w, h]) => { const q = tileRect(y * MW + x); return { x: Math.round(q.left + q.width / 2 - w / 2), y: Math.round(q.top + q.height / 2 - h / 2), width: w, height: h } }, [x, y, w, h]);
const look = (p, x, y, z) => p.evaluate(([x, y, z]) => { const L = zoomSteps(); view.z = z === 'max' ? L[L.length - 1] : z === 'fit' ? L[0] : z; view.cx = x * TS + TS / 2; view.cy = TOP + y * TS + TS / 2; clampView() }, [x, y, z]);

// ---- a. title screen ----
if (want.includes('a')) { const { ctx, p } = await page(390, 844, 3, true); await p.evaluate(() => { window.__intro.t = 10 }); await p.waitForTimeout(2500);
  await p.screenshot({ path: path.join(outDir, 'title-phone.png') }); console.log('title-phone.png', p.errs.join('|')); await ctx.close() }
// ---- b. a Luna beam ----
if (want.includes('b')) { const { ctx, p } = await page(1366, 768, 1);
  await start(p, () => { const s = devStarCity(); reindex(); window.__SC.S = s });
  const bm = await p.evaluate(() => { S.cur = 0; renderAll(); const L = S.beams.map(b => [IX[b.f], IX[b.t]]).filter(([f, t]) => f && t && f.pi === 0 && f.g.t === 'ext' && t.g.t === 'store');
    const [f, t] = L[0]; const [fx, fy] = tileXY(f.i), [tx, ty] = tileXY(t.i); return { fx, fy, tx, ty, n: L.length } });
  await step(p, 300);                                  // 10 s of play: flow and its label settle
  await look(p, (bm.fx + bm.tx) / 2, (bm.fy + bm.ty) / 2, 'max'); await step(p, 3);
  const clip = await boxAt(p, (bm.fx + bm.tx) / 2, (bm.fy + bm.ty) / 2, 640, 400);
  await record(p, 'beam-luna', clip, 240); console.log('beam', JSON.stringify(bm), p.errs.join('|')); await ctx.close() }
// ---- c. the astronaut ----
if (want.includes('c')) { const { ctx, p } = await page(1366, 768, 1);
  await start(p, () => { const s = devOpen(); reindex(); window.__SC.S = s });
  await p.evaluate(() => { S.stage = 6; S.cur = 0; renderAll(); window.__SC.explore.enterExplore() }); await step(p, 150);   // all rings open: rings 3-4 still in mist
  await p.evaluate(() => { const L = zoomSteps(); view.z = L[L.length - 1]; clampView() }); await step(p, 10);
  // walk into the mist: the nearest misted tile of an open ring it can reach, 6-12 tiles away
  const go = async () => p.evaluate(() => { const X = window.__SC.explore, W = window.__SC.world, A = X.AST, C = [];
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const d = Math.hypot(x - A.x, y - A.y); if (d < 6 || d > 18 || !W.fogged(0, x, y)) continue; const r = W.ringOf(x, y); if (r < 1 || !ringOpen(r)) continue; C.push([d, x, y]) }
    C.sort((a, b) => a[0] - b[0]); for (const [, x, y] of C) if (X.walkTo(x, y)) return { x, y, from: [A.x, A.y], n: C.length }; return { none: C.length } });
  const g = await go(); console.log('walk', JSON.stringify(g));
  const box = await p.evaluate(() => { const r = document.getElementById('gridwrap').getBoundingClientRect(); return r });
  const clip = { x: Math.round(box.x + box.width / 2 - 320), y: Math.round(box.y + box.height / 2 - 220), width: 640, height: 440 };
  // 0-5.5 s walking into the mist, 5.5-9.5 s build mode (sits, zzz), 9.5-12 s back in Explore (wakes, stretches)
  await record(p, 'astronaut', clip, 360, async k => { if (k === 165) await p.evaluate(() => window.__SC.explore.exitExplore(true)); if (k === 285) await p.evaluate(() => window.__SC.explore.enterExplore()) });
  const st = await p.evaluate(() => window.__SC.explore.AST.state); console.log('astronaut end state', st, p.errs.join('|')); await ctx.close() }
// ---- d. the 9 rare deposits ----
if (want.includes('d')) { const { ctx, p } = await page(1366, 768, 2);
  await start(p, () => { const s = devOpen(); reindex(); window.__SC.S = s });
  for (let pi = 0; pi < 9; pi++) {
    const d = await p.evaluate(pi => { S.stage = 6; const R = window.__SC.rare, W = window.__SC.world, p = S.pl[pi]; if (!p.col) { p.col = true; p.grid[START] = { t: 'hab', l: 1, dis: 0 } } W.openWorld(pi);
      const F = R.finds(pi).L.filter(f => f.k === 'd' && !p.grid[f.i] && !p.grid[f.i - 1] && !p.grid[f.i + 1] && !p.grid[f.i + MW]).sort((a, b) => a.r - b.r)[0]; R.PF(pi)[F.i] = 1; W.clearMist(pi, F.x, F.y, 3);
      if (pi === 7) { p.plat = p.plat || {}; for (let y = F.y - 2; y <= F.y + 2; y++) for (let x = F.x - 2; x <= F.x + 2; x++) p.plat[y * MW + x] = 1 }
      S.cur = pi; view.ready = false; renderAll(); return { x: F.x, y: F.y, k: R.RARE[pi], n: typeof RN !== 'undefined' ? RN[R.RARE[pi]] : R.RARE[pi], pl: PLANETS[pi].n } }, pi);
    await step(p, 5); await p.waitForTimeout(1500); await step(p, 5); await look(p, d.x, d.y, 'max'); await step(p, 150);   // the planet switch runs on real time   // the "Found!" text fades first
    const clip = await p.evaluate(([x, y]) => { const q = tileRect(y * MW + x), s = q.width; return { x: Math.round(q.left - s * 1.25), y: Math.round(q.top - s * 1.25), width: Math.round(s * 3.5), height: Math.round(s * 3.5) } }, [d.x, d.y]);
    const f = `rare-${pi + 1}-${d.pl.toLowerCase().replace(/[^a-z]+/g, '')}-${(d.n || d.k).toLowerCase().replace(/[^a-z]+/g, '-')}.png`;
    await p.screenshot({ path: path.join(outDir, f), clip }); console.log(f, JSON.stringify(clip)) }
  console.log('rare errors', p.errs.join('|')); await ctx.close() }
// ---- e. a clean colony overview ----
if (want.includes('e')) { const { ctx, p } = await page(1920, 1080, 1);
  await start(p, () => { const s = devOpen(); reindex(); window.__SC.S = s });
  await p.evaluate(() => { S.cur = 0; S.cr += 1e6; for (let k = 0; k < 4; k++) { const c = distCands(0)[0]; if (!c) break; distFound(c) } closeModal(); S.t = Math.floor(S.t / 240) * 240 + 230;   // daytime, no "Found a district" hint
    view.ready = false; renderAll() }); await step(p, 5); await p.waitForTimeout(1500);
  await p.evaluate(() => { const L = zoomSteps(); view.z = L.includes(1) ? 1 : L[0]; view.cx = 20 * TS + TS / 2; view.cy = TOP + 20 * TS; clampView() }); await step(p, 240);
  await p.screenshot({ path: path.join(outDir, 'overview-pc.png') }); console.log('overview-pc.png', p.errs.join('|')); await ctx.close() }
fs.rmSync(tmp, { recursive: true, force: true }); await b.close(); srv.close();
