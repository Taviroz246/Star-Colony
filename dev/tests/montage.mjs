// put several screenshots side by side (scaled to a common height) into one PNG, to look at them together
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [out, h, ...files] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const imgs = files.map(f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'));
const p = await b.newPage({ viewport: { width: 2400, height: +h } });
await p.setContent(`<body style="margin:0;background:#000;display:flex;gap:6px">${imgs.map(s => `<img src="${s}" style="height:${h}px">`).join('')}</body>`);
await p.waitForTimeout(300); const w = await p.evaluate(() => document.body.scrollWidth);
await p.setViewportSize({ width: w, height: +h }); await p.screenshot({ path: out }); await b.close();
