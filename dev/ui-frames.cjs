// ui-frames.cjs: makes the pixel frames of the 3.5 console UI (the --f-* and --hazard CSS variables at the end of style.css).
// Edit the maps or colours below, run 'node dev/ui-frames.cjs', and replace the ':root{--f-panel-base:...}' line in style.css
// with what it prints. Not loaded by the game.

// Pixel 9-slice frames for the console UI (stepped 45-degree corners, bevel, dark outer border) as CSS data-URI SVGs.
// Letters: O outer border, A/B top-left highlight (outer, inner), C/D bottom-right shade (inner, outer), . clear.
const maps={
 panel:['..OOOOO..','.OAAAAAO.','OABBBBBDO','OAB...CDO','OAB...CDO','OAB...CDO','OACCCCCDO','.ODDDDDO.','..OOOOO..'],
 // a key: the same with a 3 px dark lip along the bottom (bottom slice 5)
 key:['..OOOOO..','.OAAAAAO.','OABBBBBDO','OAB...CDO','OAB...CDO','OAB...CDO','OACCCCCDO','ODDDDDDDO','OOOOOOOOO','.OOOOOOO.','..OOOOO..'],
 // a folder tab: top and sides only (bottom slice 0)
 tab:['..OOOOO..','.OAAAAAO.','OABBBBBDO','OAB...CDO','OAB...CDO','OAB...CDO']};
const pal={
 base:{O:'#090D16',A:'#3B4D6B',B:'#334155',C:'#1a2436',D:'#121a29'},
 cyan:{O:'#090D16',A:'#7dd3fc',B:'#38BDF8',C:'#0e5a86',D:'#0b3a5a'},
 amber:{O:'#090D16',A:'#fbbf24',B:'#F59E0B',C:'#92400e',D:'#5c2a08'},
 mint:{O:'#090D16',A:'#86efac',B:'#4ADE80',C:'#166534',D:'#0f3d22'},
 dim:{O:'#090D16',A:'#273449',B:'#1f2a3c',C:'#151d2b',D:'#0f1622'}};
const svg=(m,p)=>{const w=m[0].length,h=m.length,by={};m.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')(by[p[c]]=by[p[c]]||[]).push('M'+x+' '+y+'h1v1h-1z')}));
 const s="<svg xmlns='http://www.w3.org/2000/svg' width='"+w+"' height='"+h+"' shape-rendering='crispEdges'>"+Object.entries(by).map(([c,d])=>"<path fill='"+c+"' d='"+d.join('')+"'/>").join('')+'</svg>';
 return 'url("data:image/svg+xml,'+s.replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E')+'")'};
const use=[['panel','base'],['panel','cyan'],['panel','amber'],['key','base'],['key','cyan'],['key','mint'],['tab','dim'],['tab','cyan']];const out=use.map(([k,c])=>`--f-${k}-${c}:${svg(maps[k],pal[c])};`);
// hazard triangle and a lock, also as data URIs
out.push(`--hazard:url("data:image/svg+xml,${"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22'><path d='M12 1L23 21H1Z' fill='#F59E0B' stroke='#090D16' stroke-width='1.5' stroke-linejoin='round'/><rect x='10.8' y='7' width='2.4' height='7.5' rx='1' fill='#1a0f05'/><rect x='10.8' y='16.2' width='2.4' height='2.4' rx='1' fill='#1a0f05'/></svg>".replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E')}");`);
console.log(':root{'+out.join('')+'}');
