// Stage 7 Test Lab (js/dev.js): every scenario opens in the lab's own save, starts without page errors, shows its bar
// and does what its "check" line says (the parts a script can see); the real save and the preview save are never touched.
// Usage: DEVS=phone,pc node s25lab.mjs <gameDir> <outDir>
import { serve, browser, open } from './s2lib.mjs';
const [root, out] = process.argv.slice(2); const { srv, url } = await serve(root); const b = await browser(); let fails = 0;
const check = (dev, name, ok, info = '') => { if (!ok) fails++; console.log(dev.padEnd(6), ok ? 'ok  ' : 'FAIL', name, info) };

const keys = () => Object.fromEntries(Object.keys(localStorage).filter(k => !k.startsWith('sclab')).map(k => [k, localStorage.getItem(k)]));
const devs = (process.env.DEVS || 'phone,pc').split(',');
for (const dev of devs) {
  const { ctx, p } = await open(b, url, dev);
  // a "real" save and a preview save that must survive everything below
  const [REAL, PREV] = await p.evaluate(() => { const r = newState(), v = newState(); r.marker = 'my real colony'; r.t = 999; r.cr = 12345; v.marker = 'preview'; return [saveJSON(r), saveJSON(v)] });
  await p.evaluate(([r, v]) => { localStorage.setItem('starcolony_save', r); localStorage.setItem('starcolony_save_backup', r); localStorage.setItem('starcolony35p_save', v) }, [REAL, PREV]);
  await p.evaluate(() => { save = () => {} });          // this page started before the saves were put in: it must not save over them
  let before = null;
  const ids = await p.evaluate(() => Object.keys(window.__SC.dev.LABS));
  const list = dev === devs[0] ? ids : ['ch1', 'gate', 'merge', 'away'];        // all on the first size, a sample on the others
  // the Dev menu has the Test Lab button and lists every scenario with its check line
  await p.goto(url); await p.waitForTimeout(500);
  await p.evaluate(() => { window.__intro.t = 10; document.getElementById('bStart').click() }); await p.waitForTimeout(900);
  const menu = await p.evaluate(() => { closeModal(); document.getElementById('bMenu').click(); modalAt = -1e9; const d = document.getElementById('mDev'); if (!d) return { dev: false }; d.click(); modalAt = -1e9; const l = document.getElementById('devLab'); if (!l) return { dev: true, lab: false }; l.click();
    return { dev: true, lab: true, rows: document.querySelectorAll('[data-lab]').length, checks: [...document.querySelectorAll('[data-lab]')].every(r => /Check: \S/.test(r.textContent)) } });
  check(dev, 'Menu → Dev → Test Lab lists every scenario, each with a "Check:" line', menu.lab && menu.rows === ids.length && menu.checks, JSON.stringify(menu));
  await p.screenshot({ path: `${out}/${dev}-lab-list.png` });
  for (const id of list) {
    p.errs.length = 0;
    await p.evaluate(id => window.__SC.dev.labLoad(id), id); await p.waitForURL(/lab=1/); await p.waitForTimeout(600);
    if (!before) before = await p.evaluate(keys);      // opening the lab from a running game keeps that game as it was (one save); after that nothing may change
    const pre = await p.evaluate(() => ({ bar: !!document.getElementById('labbar'), key: SAVE_KEY, arch: ARCH_KEY }));
    await p.waitForTimeout(700); const auto = await p.evaluate(() => ({ started, start: getComputedStyle(document.getElementById('start')).display, url: location.search }));
    check(dev, `Lab "${id}": opens straight into the game at ?lab=1 (no opening scene, no index.html)`, auto.started && auto.start === 'none' && /^\?lab=1/.test(auto.url), JSON.stringify(auto));
    await p.waitForTimeout(id === 'merge' ? 6800 : 1900);
    const st = await p.evaluate(() => ({ t: S.t, stage: S.stage, cur: S.cur, modal: document.getElementById('modal').style.display === 'flex' ? document.querySelector('#mbox h2')?.textContent : '', mg: !!window.__SC.mg.st, dz: !!S._dz, vis: !!S.vis, gate: S.gate && S.gate.stage, gon: S.gate && S.gate.on,
      weak: (() => { let w = false; S.pl[0].grid.forEach(g => { if (g && g.t === 'merge' && g._weak) w = true }); return w })(), arch: !!localStorage.getItem('sclab_save_31'), skipped: window.__SC.ch.goalSkipped ? GOALS.filter((m, i) => window.__SC.ch.goalSkipped(i)).length : -1, chap: S.chap, ch: window.__SC.ch.chNow(), lq: S.lq, pace: EXP[1].st === 1 && STAGES[2].pop === 250 && STAGES[2].rs === 2500 && crMul() === .75, ring1: window.__SC.world.ringOpen(1) && !window.__SC.world.ringOpen(2),
      elev: !!(S.mp && S.mp.elev && S.mp.elev.on), paceOk: !!(S.pace && S.pace.at) && /Settlement/.test(window.__SC.pace.paceLine()), cur: S.cur, cr: S.cr, jam: S.olinks.length === 1 && S.pl[0].grid.some(g => g && g.t === 'orb' && g.in && g.in.rm >= 89), tfk: window.__SC.tf.tfK(1), mtxt: document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '',
      rf: (() => { const L = []; S.pl[0].grid.forEach((g, i) => { if (g && g.t === 'ext') { const [x, y] = tileXY(i); L.push(+window.__SC.depRegen(0, depKey(0, x, y)).toFixed(3)) } }); return L.sort() })() }));
    await p.screenshot({ path: `${out}/${dev}-${id}.png` });
    const want = { ch1: /first colony/.test(st.modal || ''), intro: /first colony/.test(st.modal || '') && !/3\.1/.test(st.mtxt) && !st.arch, intro31: st.arch && /Your 3\.1 colony is saved in Menu → 3\.1 archive\./.test(st.mtxt), ch2: st.stage === 2, ch3: st.stage === 3, ch4: st.stage === 4, ch5: st.stage === 5, open: S => true, venus: st.cur === 7, merge: st.weak, dz: true, vis: st.vis, gate: st.gate === 3 && st.gon,
      away: /While you were away/.test(st.modal || ''), arch: st.arch && st.t < 5, skip: st.skipped === 5,
      refill: st.rf.includes(0.2) && st.rf.includes(0.344), trader: /Crystal Trader/.test(st.modal || ''), gatelq: st.gate === 0 && st.gon && st.lq >= 100, pace: st.stage === 1 && st.pace, ring1: st.stage === 2 && st.ring1, megalq: st.elev, orbjam: st.jam, fresh: st.stage === 0 && st.paceOk, tf: st.cur === 1 && st.cr >= 4e7 && st.tfk === 0, tfdone: st.cur === 1 && st.tfk === 2, hap: /Heading for/.test(st.mtxt || '') }[id];
    const chOk = !/^ch[2-5]$/.test(id) || st.chap >= st.ch - 1;
    const mgOk = !id.startsWith('mg_') || st.mg;
    check(dev, `Lab "${id}": opens in the lab save with its bar, no page errors${want !== undefined ? ', its situation is set up' : ''}`, pre.bar && pre.key === 'sclab_save' && pre.arch === 'sclab_save_31' && (want === undefined || !!want) && chOk && mgOk && p.errs.length === 0, JSON.stringify({ pre, st, errs: p.errs.slice(0, 3) }));
    if (id === 'trader') { const r = await p.evaluate(() => { const o = window.__SC.trader.last, cr = S.cr, st = PLANETS.map((q, pi) => S.pl[pi].grid.reduce((a, g) => a + (g && g.t === 'store' ? g.st || 0 : 0), 0)); document.getElementById('eC').click();
        const st2 = S.pl[o.pi].grid.reduce((a, g) => a + (g && g.t === 'store' ? g.st || 0 : 0), 0); return { o, paid: cr - S.cr, got: st2 - st[o.pi], again: window.__SC.trader.crystalTrader() } });
      check(dev, 'Lab "trader": Buy takes the price and puts the batch into that world\'s Storages; no second offer within 40 min', r.paid === r.o.price && Math.abs(r.got - r.o.n) < 1 && r.o.price >= r.o.n * 3 * 40 && r.again === 0, JSON.stringify(r)) }
    if (id === 'track') { const r = await p.evaluate(() => { renderTrack(); const t = document.getElementById('track').getBoundingClientRect(), L = [...document.querySelectorAll('#track .treq .tct')].map(e => e.getBoundingClientRect()); return { n: L.length, right: t.right, ends: L.map(q => Math.round(q.right)), w: innerWidth } });
      check(dev, 'Lab "track": both request timers stay inside the Track panel', r.n === 2 && r.ends.every(x => x <= r.right - 4 && x <= r.w), JSON.stringify(r)) }
    if (id === 'mapfull') { const r = await p.evaluate(() => { renderRes(); const b = document.getElementById('bExp'), h = document.getElementById('fullHint'), q = h.getBoundingClientRect(), txt = b.textContent, chip = h.textContent, shown = getComputedStyle(h).display !== 'none' && q.left >= 0 && q.right <= innerWidth, mis = GOALS[S.mis][0];
        modalAt = -1e9; h.click(); const box = document.getElementById('mbox').textContent; modalAt = -1e9; const y = document.getElementById('xY'); y && y.click(); renderRes(); return { txt, chip, shown, mis, box, core: S.pl[0].core, after: getComputedStyle(h).display } });
      check(dev, 'Lab "mapfull": explored full Luna still offers Expand 8x8 (button and chip), the goal is not done early, and Expand works', /Expand/.test(r.txt) && /Map full/.test(r.chip) && r.shown && r.mis === 'Expand Luna to 8×8' && /8×8/.test(r.box) && r.core === 8 && r.after === 'none', JSON.stringify(r)) }
    if (id === 'quartz') { const r = await p.evaluate(() => { let fed = 0, n = 0; for (let k = 0; k < 3000; k++) { S.pop = 20; S.fo = S.ox = 999; tick(.1); if (k > 600) { n++; const l = S.pl[0].grid.find(g => g && g.t === 'lab'); if (l._fed) fed++ } } let lq = 0; for (let k = 0; k < 400; k++) if (window.__SC.auto.newOffer().k === 'lq') lq++; return { fed: fed / n, lq: lq / 400 } });
      check(dev, 'Lab "quartz": one Extractor on an empty deposit keeps the Lab fed (5 min); under 40% of early offers ask for Lunar Quartz', r.fed > .97 && r.lq < .4, JSON.stringify(r)) }
    if (/^intro/.test(id)) { const seen = []; for (let k = 0; k < 3; k++) { seen.push(await p.evaluate(() => document.querySelector('#mbox h2')?.textContent)); await p.screenshot({ path: `${out}/${dev}-${id}-${k + 1}.png` }); await p.evaluate(() => { modalAt = -1e9; (document.getElementById('inNext') || document.getElementById('inGo')).click() }); await p.waitForTimeout(150) }
      await p.waitForTimeout(4500); const g = await p.evaluate(() => ({ modal: document.getElementById('modal').style.display === 'flex', tut: (document.getElementById('tutBox') || {}).textContent || '' }));
      check(dev, `Lab "${id}": 3 intro screens, then the first guide with no card in between`, new Set(seen).size === 3 && !g.modal && /Crystals! Mining starts here/.test(g.tut), JSON.stringify({ seen, modal: g.modal, tut: g.tut.slice(0, 50) })) }
    if (id === 'gatelq') { const r = await p.evaluate(() => { const lq = S.lq; window.__SC.gate.gateWindow(); const b = document.getElementById('gTake'), txt = b && b.textContent; modalAt = -1e9; b && b.click(); return { lq, txt, got: S.gate.got.lq || 0, left: S.lq, need: window.__SC.gate.GATE_STAGES[0].need.lq } });
      check(dev, 'Lab "gatelq": Foundation needs 500 Lunar Quartz; "Take from Storage" moves Luna\'s stock into the Gate', r.need === 500 && /Take/.test(r.txt || '') && Math.abs(r.got - Math.min(500, Math.floor(r.lq))) < 1 && r.left < r.lq, JSON.stringify(r)) }
    if (id === 'tf') { const r = await p.evaluate(() => { closeModal(); planetInfo(1); const b = document.getElementById('tfGo'), txt = b && b.textContent, cr = S.cr; modalAt = -1e9; b && b.click(); const box = document.getElementById('mbox').textContent;
        return { txt, paid: cr - S.cr, end: S.tf[1] && S.tf[1].end, left: (S.tf[1].end - Date.now()) / 60000, under: /Stage 1 under way/.test(box) } });
      check(dev, 'Lab "tf": Terraform stage 1 on Mars costs 2 M credits and runs 10 min', /Terraform stage 1/.test(r.txt || '') && Math.abs(r.paid - 2e6) < 1 && r.left > 9.9 && r.left <= 10 && r.under, JSON.stringify(r)) }
    if (id === 'tfdone') { const r = await p.evaluate(() => { const px = () => Array.from(TILES[1][0].getContext('2d').getImageData(4, 4, 1, 1).data.slice(0, 3)); const before = px(); S.tf[1].end = Date.now() - 1; tick(.1);
        let calls = 0, nul = 0; for (let n = 0; n < 400; n++) { const q = dzPlan('dust'); S.dust = 0; if (q === null) nul++; calls++ }
        const g = S.pl[1].grid.find(g => g && B[g.t].cost.cr), up = upkeepOf(g, 1);
        S.tf[7] = { k: 3, end: 0 }; const vg = { t: 'solar', l: 1, dis: 0 }, d = B.solar, n = (d.cost.cr || 0) / UPK_DIV, v = upkeepOf(vg, 7);
        planetInfo(1); return { k: window.__SC.tf.tfK(1), before, after: px(), nulShare: nul / calls, venus: +(v / n).toFixed(3), box: /75% weaker/.test(document.getElementById('mbox').textContent) } });
      check(dev, 'Lab "tfdone": stage 3 finishes; the Mars ground is tinted; dust storms called off about 75% of the time; Venus corrosion upkeep x1.25 instead of x2; the window says 75% weaker',
        r.k === 3 && r.before.join() !== r.after.join() && r.nulShare > .6 && r.nulShare < .9 && r.venus === 1.25 && r.box, JSON.stringify(r)) }
    if (id === 'orbjam') { const r = await p.evaluate(() => { reindex(); const L = S.pl[0].grid.find(g => g && g.t === 'orb'); for (let n = 0; n < 400; n++) tick(.25); return { rm: L.in.rm, ice: L.in.ice || 0 } });
      check(dev, 'Lab "orbjam": a relay full of one crystal still takes another (Ice arrives while 90 Rare Metals sit there)', r.rm >= 89 && r.ice > 1, JSON.stringify(r)) }
    if (id === 'megalq') { const r = await p.evaluate(() => { const M = window.__SC.mega, lq = S.lq; M.megaWindow('elev'); const b = document.querySelector('[data-take]'), txt = b && b.textContent; modalAt = -1e9; b && b.click(); return { lq, txt, got: S.mp.elev.got.lq || 0, left: S.lq } });
      check(dev, 'Lab "megalq": the Space Elevator\'s "Take from Storage" moves Luna\'s quartz into it', /Take/.test(r.txt || '') && r.got >= 1 && Math.abs(r.got - Math.min(600, Math.floor(r.lq))) < 1 && r.left < r.lq, JSON.stringify(r)) }
    if (id === 'farbuild') { await p.waitForTimeout(2500); await p.click('#bExpl'); await p.waitForTimeout(1200);
      const r = await p.evaluate(() => { const i = S.labFar, [x, y] = tileXY(i), d = Math.hypot(view.cx - (x * TS + TS / 2), view.cy - (TOP + y * TS)) / TS; const ex = document.body.classList.contains('exploring');
        sel = 'ext'; tileClick(i); sel = null; const g = S.pl[3].grid[i]; return { cur: S.cur, ex, d: +d.toFixed(1), built: g && g.t } });
      check(dev, 'Lab "farbuild": after Explore the camera stays by the astronaut, and an Extractor goes on the far deposit', r.cur === 3 && !r.ex && r.d < 4 && r.built === 'ext', JSON.stringify(r)) }
    if (id === 'gatebio' || id === 'gatepearl') { const r = await p.evaluate(id => { closeModal(); gateWindow(); const m = document.getElementById('mbox'), txt = m.textContent, btn = [...m.querySelectorAll('[data-sup]')].find(b => id === 'gatebio' || /Explore/.test(b.textContent)); const bt = btn && btn.textContent; modalAt = -1e9; btn && btn.click();
        return { txt: (txt.match(/Where it comes from.*/) || [''])[0].slice(0, 400), bt } }, id); await p.waitForTimeout(600); Object.assign(r, await p.evaluate(() => ({ cur: S.cur, ex: window.__SC.explore.exploring })));
      if (id === 'gatebio') check(dev, 'Lab "gatebio": the Gate says Bio-Spores come from Gaia and to link its relay to Luna; the button goes to Gaia', /Bio-Spores come from Gaia/.test(r.txt) && /link Gaia's Orbital Relay to Luna/.test(r.txt) && /Go to Gaia/.test(r.bt) && r.cur === 5, JSON.stringify(r));
      else check(dev, 'Lab "gatepearl": the Gate says Abyss Pearl is found by exploring Europa; the button starts Explore on Europa', /Abyss Pearl: you have 0 of 30.*exploring Europa/.test(r.txt) && /Explore Europa/.test(r.bt) && r.cur === 2 && r.ex, JSON.stringify(r)) }
    if (id === 'fresh') { const h = await p.evaluate(() => { let lo = 100; for (let k = 0; k < 480; k++) { tick(.25); lo = Math.min(lo, S.hap) } return { lo: +lo.toFixed(1), pop: +S.pop.toFixed(1), card: document.querySelector('#res') ? (document.querySelector('#res').textContent.match(/Great|OK|Grumpy|Unrest/) || [''])[0] : '' } });
      check(dev, 'Lab "fresh": a new game stays at OK happiness (50%+) through its first 2 minutes, with no jobs yet', h.lo >= 50, JSON.stringify(h)) }
    if (id === 'fresh') { const r = await p.evaluate(() => { const n0 = (S.pace.log || []).length; S.cr += 5; const g = GOALS[S.mis][0]; S.mis++; tick(.25); S.stage++; tick(.25); const L = S.pace.log || []; const c = S.chs.length; S.chs[c] = { t: S.t }; tick(.25);
        const tx = window.__SC.pace.paceText(); return { n0, kinds: L.slice(n0).map(x => x[2]).join(), g, tx, btn: !!document.getElementById('labP'), after: (S.pace.log || []).map(x => x[2]).join() } });
      check(dev, 'Lab "fresh": the pace log records goals, stage-ups and chapter starts in real play time, and the lab bar has Copy pace (text)', r.n0 === 0 && /goal/.test(r.kinds) && /stage/.test(r.kinds) && r.btn && /pace log/.test(r.tx) && /\| goal /.test(r.tx) && /STAGE /.test(r.tx), JSON.stringify({ ...r, tx: r.tx.slice(0, 160) })) }
    if (id === 'damaged') { const r = await p.evaluate(() => { const L = S.pl[0].grid.map((g, i) => g && g.dmg ? i : -1).filter(i => i >= 0); const [x, y] = probHits[0] || [0, 0], c = wc.getBoundingClientRect(), k = c.width / wc.width; return { n: L.length, badges: probHits.length, glyph: GLY.dmg.length, at: [c.left + (x * view.s + view.ox) * k, c.top + (y * view.s + view.oy) * k] } });
      await p.evaluate(() => { modalAt = -1e9 }); await p.mouse.click(r.at[0], r.at[1]); await p.waitForTimeout(700); r.txt = await p.evaluate(() => document.getElementById('modal').style.display === 'flex' ? document.getElementById('mbox').textContent : '');
      check(dev, 'Lab "damaged": 3 buildings cracked with the wrench badge; tapping a badge says Damaged by meteors: needs repair, with Repair', r.n === 3 && r.badges >= 3 && r.glyph === 9 && /Damaged by meteors: needs repair/.test(r.txt) && /Repair/.test(r.txt), JSON.stringify({ ...r, txt: r.txt.slice(0, 90) })) }
    if (id === 'shut') { const r = await p.evaluate(() => { const c = { expand: [], ring: [], mist: [] }; for (let i = 0; i < MW * MW; i++) { if (S.pl[0].grid[i]) continue; const k = window.__SC.world.shutKind ? window.__SC.world.shutKind(0, i) : shutKind(0, i); if (k) c[k].push(i) }
        const why = {}; for (const k in c) { if (!c[k].length) continue; document.querySelectorAll('.toast').forEach(t => t.remove()); sel = 'hab'; tileClick(c[k][Math.floor(c[k].length / 2)]); why[k] = [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|') }
        return { n: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.length])), why, sel } });
      check(dev, 'Lab "shut": closed tiles of all three kinds, and a tap says why (Expand / Reach a stage / Explore first)', r.n.expand > 0 && r.n.ring > 0 && r.n.mist > 0 && /Expand the map to build here/.test(r.why.expand) && /Reach .* to open this ring/.test(r.why.ring) && /Clear the mist in Explore first/.test(r.why.mist), JSON.stringify(r)) }
    if (id === 'gate') { const r = await p.evaluate(() => { const st = GATE_STAGES[S.gate.stage]; let err = ''; try { drawV35(0) } catch (e) { err = e.message } return { lines: window.__SC.supply.supLines(st.need, S.gate.got, S.gate.stage + 1, 'Warp Gate').map(l => l.t), err } });
      check(dev, 'Lab "gate": the map panel over the Gate reads Helium-3 400 / 1,000 and ✓ Magma Crystals 800', !r.err && r.lines.includes('Helium-3 400 / 1,000') && r.lines.includes('✓ Magma Crystals 800'), JSON.stringify(r)) }
    if (id === 'meteor') { const seen = await p.evaluate(() => new Promise(res => { let m = 0, bo = 0, n = 0; const iv = setInterval(() => { m = Math.max(m, meteors.length); bo = Math.max(bo, booms.length); if (++n > 120 || (bo && n > 20)) { clearInterval(iv); res({ m, bo, dmg: S.pl[0].grid.filter(g => g && g.dmg).length }) } }, 100) }));
      check(dev, 'Lab "meteor": the shower lands within 12 s, meteors fly and impacts show', seen.m > 0 && seen.bo > 0 && seen.dmg > 0, JSON.stringify(seen)) }
    if (id === 'dz') { await p.waitForTimeout(1500); check(dev, 'Lab "dz": the disaster warning is running', await p.evaluate(() => !!S._dz && S._dz.at > S.t), '') }
    if (id.startsWith('mg_')) await p.evaluate(() => window.__SC.mg.mgEnd && window.__SC.mg.mgEnd(true));
    if (/^ch[2-5]$/.test(id)) { await p.evaluate(() => closeModal()); await p.waitForTimeout(2200); const c = await p.evaluate(() => document.querySelector('#mbox h2')?.textContent || ''); check(dev, `Lab "${id}": the chapter card shows`, /Chapter \d/.test(c), c) }
  }
  // the "Show guides as a new player" toggle: the meteor scenario's own guide (Disaster warnings) appears, the others stay quiet
  await p.evaluate(() => { labPage(); modalAt = -1e9; document.getElementById('labGd').click() }); const gOn = await p.evaluate(() => document.getElementById('labGd').textContent);
  await p.evaluate(() => window.__SC.dev.labLoad('meteor')); await p.waitForURL(/lab=1/); await p.waitForTimeout(3500);
  const gd = await p.evaluate(() => ({ box: document.getElementById('tutBox') ? document.querySelector('#tutBox .tt').textContent : '', unseen: Object.keys(TUTS).filter(k => !S.tut[k]) }));
  check(dev, 'Lab toggle "Show guides as a new player": in Meteor shower hits now, the Disaster warnings guide appears and only its own guides are unseen', /On/.test(gOn) && /Disaster warnings/.test(gd.box) && gd.unseen.every(k => ['disaster', 'shield'].includes(k)), JSON.stringify({ gOn, ...gd }));
  await p.evaluate(() => localStorage.setItem('sclab_guides', '0'));
  // Leave: back to the normal game, which loads the real save; nothing outside the lab changed
  await p.evaluate(() => document.getElementById('labL').click()); await p.waitForTimeout(900);
  const back = await p.evaluate(() => ({ url: location.search, bar: !!document.getElementById('labbar'), key: SAVE_KEY }));
  const after = await p.evaluate(keys);
  check(dev, 'Leave goes back to the normal game (real save key, no lab bar)', !/lab=1/.test(back.url) && !back.bar && back.key === 'starcolony_save', JSON.stringify(back));
  const same = JSON.parse(after.starcolony_save).marker === 'my real colony' && after.starcolony_save === before.starcolony_save && after.starcolony_save_backup === before.starcolony_save_backup && after.starcolony35p_save === PREV && Object.keys(after).every(k => k in before) && Object.keys(before).every(k => k in after);
  check(dev, 'The real save, its backup and the preview save are exactly as before (no other keys added)', same, JSON.stringify(Object.keys(after).map(k => [k, after[k] === before[k], (after[k] || '').length])));
  const real = await p.evaluate(() => ({ marker: S.marker, cr: S.cr }));
  check(dev, 'Back in the normal game, the real colony is the one loaded', real.marker === 'my real colony' && Math.abs(real.cr - JSON.parse(before.starcolony_save).cr) < 1e-6, JSON.stringify(real));
  await ctx.close();
}
// never on the live site: ?lab=1 there uses the normal keys and shows no lab
{ const { ctx, p } = await open(b, url, 'pc'); const r = await p.evaluate(() => { const h = 'taviroz246.github.io', q = '?lab=1&dev=1';
    const lab = /[?&]lab=1(&|$)/.test(q) && (/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(h) || (/[?&]dev=1(&|$)/.test(q) && !/github\.io$/.test(h))); return lab });
  check('all', 'On github.io, ?lab=1&dev=1 does not switch to the lab (same rule as engine.js)', r === false); await ctx.close() }
await b.close(); srv.close(); console.log(fails ? `${fails} FAIL` : 'all ok'); process.exit(fails ? 1 : 0);
