// 4.0.4: a calmer screen. Early on: Research, Happiness and Lunar Quartz cards hidden, one "Next" card for locked
// buildings, no Layout button, Goals without Visitors / Offers / Network; later they all show. No feedback button
// while FEEDBACK_URL is empty.
// Usage: node s29calm.mjs <gameDir> <outDir>
import { serve, browser, open, startWith } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
const EARLY = () => { const s = newState(); window.__SC.S = s; S = s; Object.assign(s, { seen: window.GAME_VERSION, music: false, sfx: false, nextEv: 1e9, vNext: 1e9 }); s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1; return s };
const vis = (p, k) => p.evaluate(k => { const e = document.querySelector(`#res .r[data-k="${k}"]`); return !!e && getComputedStyle(e).display !== 'none' }, k);
for (const dev of ['phone', 'pc']) {
  const { ctx, p } = await open(b, url, dev); await startWith(p, EARLY); await p.waitForTimeout(400); await p.evaluate(() => renderAll());
  const early = { rs: await vis(p, 'rs'), hap: await vis(p, 'hap'), lq: await vis(p, 'lq'), cr: await vis(p, 'cr'), en: await vis(p, 'en') };
  check(dev, 'start: Research, Happiness and Lunar Quartz hidden; Credits and energy shown', !early.rs && !early.hap && !early.lq && early.cr && early.en, JSON.stringify(early));
  const bb = await p.evaluate(() => ({ locks: document.querySelectorAll('#build .bb.lock').length, next: (document.querySelector('#build .bb.next .n') || {}).textContent || '', lay: getComputedStyle($('bLay')).display }));
  check(dev, 'build bar: one "Next: …" card for locked buildings; no Layout button yet', bb.locks === 1 && /^Next: /.test(bb.next) && bb.lay === 'none', JSON.stringify(bb));
  await p.screenshot({ path: `${out}/${dev}-early.png` });
  const g = await p.evaluate(() => { $('bMis').click(); const t = [...document.querySelectorAll('#mbox .sec')].map(s => s.textContent.trim()); closeModal(); return t });
  check(dev, 'Goals: no Visitors, Offers or Network sections at the start', !g.some(t => /^(Visitors|Offers|Network)/.test(t)), JSON.stringify(g));
  const m = await p.evaluate(() => { $('bMenu').click(); const f = !!$('mFeed'); closeModal(); return f });
  check(dev, 'no Send feedback button while FEEDBACK_URL is empty', !m);
  // later: a Settlement colony shows everything
  await p.evaluate(() => { const s = devSettlement(); window.__SC.S = s; S = s; s.music = false; s.sfx = false; s.nextEv = 1e9; s.vNext = 1e9; s.tut = Object.fromEntries(Object.keys(TUTS).map(k => [k, 1])); s.tut.chapters = 1; renderAll() });
  await p.waitForTimeout(300);
  const late = { rs: await vis(p, 'rs'), hap: await vis(p, 'hap'), lq: await vis(p, 'lq'), lay: await p.evaluate(() => getComputedStyle($('bLay')).display) };
  check(dev, 'Settlement: all cards and the Layout button show', late.rs && late.hap && late.lq && late.lay !== 'none', JSON.stringify(late));
  const g2 = await p.evaluate(() => { $('bMis').click(); const t = [...document.querySelectorAll('#mbox .sec')].map(s => s.textContent.trim()); closeModal(); return t });
  check(dev, 'Settlement Goals: Visitors and Network sections show', g2.some(t => /^Visitors/.test(t)) && g2.some(t => /^Network/.test(t)), JSON.stringify(g2));
  await p.screenshot({ path: `${out}/${dev}-late.png` }); await ctx.close() }
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'all ok'); process.exit(fails ? 1 : 0);
