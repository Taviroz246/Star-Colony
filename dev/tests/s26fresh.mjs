// Stage 7: a real New game on a clean profile (no Test Lab, no params) starts clean: the normal save keys, no lab/dev flags leaking in
// (even with Test Lab leftovers in storage), the first guide is the first guide, the pace log starts at zero.
// Usage: DEVS=phone,pc node s26fresh.mjs <gameDir> <outDir>
import { serve, browser, open } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };
// the offline cache list (sw.js FILES) holds every script, every js/ file and every asset the page uses, and nothing that is missing; no console.log left in the game
{ const fs = await import('node:fs'), rd = f => fs.readFileSync(`${root}/${f}`, 'utf8'), F = eval(rd('sw.js').match(/const FILES=(\[.*?\]);/)[1]), idx = rd('index.html');
  const sc = [...idx.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1].split('?')[0]), js = fs.readdirSync(`${root}/js`).map(f => 'js/' + f), assets = [...idx.matchAll(/(?:href|src)="([^"#:]+\.(?:css|json|png|ico))"/g)].map(m => m[1]);
  const miss = [...new Set([...js, ...sc, ...assets])].filter(f => !F.includes(f)), gone = F.filter(f => f !== './' && !fs.existsSync(`${root}/${f}`)), logs = js.filter(f => /console\.(log|debug|info)/.test(rd(f)));
  check('static', 'sw.js FILES lists every js/ file, script tag and asset of index.html, none missing on disk; no console.log in js/', !miss.length && !gone.length && !logs.length, JSON.stringify({ miss, gone, logs })) }
for (const dev of (process.env.DEVS || 'phone,pc').split(',')) {
  const { ctx, p } = await open(b, url, dev);
  // Test Lab leftovers from an earlier visit (same browser profile): the normal game must ignore them
  await p.evaluate(() => { localStorage.setItem('sclab_guides', '1'); localStorage.setItem('sclab_cur', 'fresh'); localStorage.setItem('sclab_save', '{"junk":1}'); });
  await p.goto(url); await p.waitForTimeout(600);
  const pre = await p.evaluate(() => ({ lab: LAB, key: SAVE_KEY, labbar: !!document.getElementById('labbar'), saves: Object.keys(localStorage).filter(k => /^starcolony/.test(k)), url: location.search }));
  check(dev, 'a clean profile opens the normal game: no ?lab, normal save key, no lab bar, only normal save keys', !pre.lab && pre.key === 'starcolony_save' && !pre.labbar && pre.url === '' && pre.saves.every(k => /^starcolony_save/.test(k)), JSON.stringify(pre));
  await p.evaluate(() => { window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(1200);
  const st = await p.evaluate(() => ({ t: S.t, stage: S.stage, mis: S.mis, tut: Object.keys(S.tut).length, chap: S.chap, pace: S.pace && S.pace.s < 5 && !(S.pace.log || []).length, cr: S.cr, pop: S.pop, gap: window.__SC.tutGap, sys: window.__SC.tutSysGap, chQuiet: window.__SC.chQuiet, cur: S.cur }));
  check(dev, 'New game: game time 0, Landing stage, goal 1, no guide marked seen, no test hooks set (tutGap, chQuiet), pace log empty', st.t < 5 && st.stage === 0 && st.mis === 0 && st.tut === 0 && st.gap === undefined && st.sys === undefined && !st.chQuiet && st.pace, JSON.stringify(st));
  const wm = await p.evaluate(() => { const m = document.getElementById('modal'); return m.style.display === 'flex' && /first human colony beyond Earth/.test(m.textContent) && !/3\.1|What.s new/.test(m.textContent) });
  check(dev, 'the new game intro shows first (no 3.1 line on a clean profile), and guides wait behind it', wm);
  // the cards a new player meets, in order: tap each one's main button (guides wait behind every card)
  const cards = []; for (let k = 0; k < 6; k++) { const t = await p.evaluate(() => { modalAt = -1e9; const m = document.getElementById('modal'); if (m.style.display !== 'flex') return null; const h = m.querySelector('h2'), bt = [...m.querySelectorAll('button')].find(x => !/^$/.test(x.textContent)); const r = (h ? h.textContent : '?').trim(); bt.click(); return r }); if (!t) break; cards.push(t); await p.waitForTimeout(700) }
  console.log(dev.padEnd(6), 'cards before the first guide:', JSON.stringify(cards));
  // play a little: the first guide to appear is the first one (Your first Extractor), none from a lab toggle
  let first = null; for (let k = 0; k < 40 && !first; k++) { await p.waitForTimeout(500); first = await p.evaluate(() => document.body.classList.contains('tutOn') ? (document.getElementById('tutBox') || {}).textContent : null) }
  const g = await p.evaluate(() => ({ q: document.getElementById('tutBox') ? document.getElementById('tutBox').textContent.slice(0, 80) : '', stored: Object.keys(JSON.parse(localStorage.getItem('starcolony_save') || '{}').tut || {}) }));
  check(dev, 'the first guide is "Your first Extractor" (guides start from the first one, not a lab guide)', /Crystals! Mining starts here/.test(first || ''), JSON.stringify({ first: (first || '').slice(0, 70), ...g }));
  const lab = await p.evaluate(() => ({ keys: Object.keys(localStorage).filter(k => /^sclab/.test(k)), labSave: localStorage.getItem('sclab_save') }));
  check(dev, 'the normal game never reads or writes the lab keys (lab leftovers untouched)', lab.labSave === '{"junk":1}', JSON.stringify(lab));
  check(dev, 'no page errors', p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
  await p.screenshot({ path: `${out}/${dev}-fresh.png` }); await ctx.close();
}
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
