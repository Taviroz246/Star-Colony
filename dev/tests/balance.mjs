// Balance bot runner: plays a fresh colony with dev/tests/bot/brain.js in the real game (headless Chrome) and
// reports the time per chapter. Not in run-all (a measurement, about 5-15 minutes per profile).
// Usage: node balance.mjs <game folder> <out folder> [profile ...] [--hours N] [--seed N]
//        profiles: active, casual (default: both). Writes <out>/<profile>.json and prints a table.
import { serve, browser, open } from './s2lib.mjs'; import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), G = args[0], OUT = args[1] || 'out/balance';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? +args[i + 1] : d };
const profs = args.slice(2).filter((a, i, A) => !a.startsWith('--') && !(i > 0 && A[i - 1].startsWith('--')));
const HOURS = opt('hours', 30), SEED = opt('seed', 7);
fs.mkdirSync(OUT, { recursive: true });
const brain = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'bot', 'brain.js'), 'utf8');
const { srv, url } = await serve(G); const b = await browser();
const h = s => (s / 3600).toFixed(2);
for (const prof of profs.length ? profs : ['active', 'casual']) {
  const { ctx, p } = await open(b, url, 'pc');
  await p.addScriptTag({ content: brain }); await p.evaluate(([n, s]) => BOT.init(n, s), [prof, SEED]);
  const t0 = Date.now(); let r;
  for (;;) {
    r = await p.evaluate(() => BOT.run(1800));
    console.log(`${prof} ${h(r.t)}h game, ${h(r.play)}h play: stage ${r.stage} ch ${r.ch + 1} goal ${r.mis} "${r.goal}" pop ${r.pop} hap ${r.hap} cr ${r.cr}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    if (r.won || r.play >= HOURS * 3600) break;
  }
  const rep = await p.evaluate(() => BOT.report()); rep.errs = p.errs; rep.final = r; rep.prof = prof; rep.seed = SEED;
  fs.writeFileSync(path.join(OUT, prof + '.json'), JSON.stringify(rep, null, 1));
  console.log(`\n== ${prof}: ${r.won ? 'Gate open' : 'stopped'} after ${h(r.play)} h play (${h(r.t)} h game), ${rep.games} mini-games, page errors ${p.errs.length}`);
  let last = 0; for (const m of rep.ms) { console.log(`  ${h(m.play)} h play  stage ${m.stage}  chapter ${m.ch + 1}${m.won ? ' (Gate open)' : ''}  goal #${m.mis}  (+${h(m.play - last)} h)`); last = m.play }
  console.log('  stuck counts:', JSON.stringify(rep.stuck));
  await ctx.close();
}
await b.close(); srv.close();
