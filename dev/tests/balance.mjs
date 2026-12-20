// Balance bot runner: plays a fresh colony with dev/tests/bot/brain.js in the real game (headless Chrome) and
// reports the time per chapter. Not in run-all (a measurement, about 5-15 minutes per profile).
// Usage: node balance.mjs <game folder> <out folder> [profile ...] [--hours N] [--seed N] [--dt 0.5] [--stall 1]
//        profiles: active, casual (default: both). Writes <out>/<profile>.json and prints a table.
import { serve, browser, open } from './s2lib.mjs'; import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), G = args[0], OUT = args[1] || 'out/balance';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? +args[i + 1] : d };
const sopt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : '' };
const JS = sopt('js');   // --js file: code run in the page before the bot starts (to try balance changes without editing the game)
const profs = args.slice(2).filter((a, i, A) => !a.startsWith('--') && !(i > 0 && A[i - 1].startsWith('--')));
const HOURS = opt('hours', 30), SEED = opt('seed', 7), DT = opt('dt', .5), STALL = opt('stall', 1), FROM = sopt('fromfile') ? 'JSON.parse(' + JSON.stringify(fs.readFileSync(sopt('fromfile'), 'utf8')) + ')' : (sopt('from') || '');   // --fromfile out/x/active-save.json: carry on from a saved game   // --from 'js expression': start from that state (e.g. a dev save) instead of a new game   // --stall N: stop after N h of play with no goal done
fs.mkdirSync(OUT, { recursive: true });
const brain = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'bot', 'brain.js'), 'utf8');
const { srv, url } = await serve(G); const b = await browser();
const h = s => (s / 3600).toFixed(2);
for (const prof of profs.length ? profs : ['active', 'casual']) {
  const { ctx, p } = await open(b, url, 'pc');
  await p.addScriptTag({ content: brain }); if (JS) await p.addScriptTag({ content: fs.readFileSync(JS, 'utf8') });
  await p.evaluate(([n, s, d, f]) => { BOT.dt = d; BOT.init(n, s, f ? new Function('return ' + f) : undefined) }, [prof, SEED, DT, FROM]);
  const t0 = Date.now(); let r, lastMis = -1, lastAt = 0, lastProg = 0, lastStage = -1, stalled = false;
  for (;;) {
    r = await p.evaluate(() => BOT.run(900));
    // progress: a goal done, a stage reached, or the next stage's slowest requirement up 5 points
    if (r.mis !== lastMis || r.stage !== lastStage || r.prog >= lastProg + .05) { lastMis = r.mis; lastStage = r.stage; lastProg = r.prog; lastAt = r.play }
    console.log(`${prof} ${h(r.t)}h game, ${h(r.play)}h play: stage ${r.stage} ch ${r.ch + 1} goal ${r.mis} "${r.goal}" pop ${r.pop} hap ${r.hap} cr ${r.cr}${r.stuck?" stuck "+JSON.stringify(r.stuck):""}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    if (r.won || r.play >= HOURS * 3600) break;
    if (r.play - lastAt >= STALL * 3600) { stalled = true; break }
  }
  const rep = await p.evaluate(() => BOT.report()); rep.errs = p.errs; rep.final = r; rep.prof = prof; rep.seed = SEED; rep.dt = DT; rep.stalled = stalled && { goal: r.goal, since: lastAt, real: (Date.now() - t0) / 1000 };
  fs.writeFileSync(path.join(OUT, prof + '.json'), JSON.stringify(rep, null, 1));
  fs.writeFileSync(path.join(OUT, prof + '-save.json'), await p.evaluate(() => saveJSON(S)));   // the final game, to load with --from 'upgradeSave(JSON.parse(...))' or in a probe
  console.log(`\n== ${prof}: ${r.won ? 'Gate open' : stalled ? 'STALLED on "' + r.goal + '" since ' + h(lastAt) + ' h play; stopped' : 'stopped'} after ${h(r.play)} h play (${h(r.t)} h game), ${rep.games} mini-games, page errors ${p.errs.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s real`);
  let last = 0; for (const m of rep.ms) { console.log(`  ${h(m.play)} h play  stage ${m.stage}  chapter ${m.ch + 1}${m.won ? ' (Gate open)' : ''}  goal #${m.mis}  (+${h(m.play - last)} h)`); last = m.play }
  console.log('  stuck counts:', JSON.stringify(rep.stuck));
  console.log('  real time (s): simulation', (rep.perf.tick / 1e3).toFixed(0), ' bot decisions', (rep.perf.look / 1e3).toFixed(0), ' events/progress', (rep.perf.other / 1e3).toFixed(0));
  await ctx.close();
}
await b.close(); srv.close();
