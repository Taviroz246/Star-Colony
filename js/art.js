// ================= ART (3.5): everything on the map, drawn by hand in code at 32 px tiles =================
// Style (the icon art in O:\Star-Colony\references): navy outline, bright white roofs with a highlight at the top-left,
// darker right sides, cyan glass and lights, a little yellow; light comes from the top-left.
// Every building type has its own ACCENT colour (rim, bands, doors, roof marks) so a dense city reads from far away;
// related buildings share a hue family (housing blues, research purples, life greens, energy yellows/oranges ...).
// Buildings are 32 px wide; their bottom 32 px is their tile and taller ones rise above it. Keep the outer 1 px of a
// sprite canvas empty: outline32 draws the navy outline there.
const C32={o:'#141a33',w0:'#ffffff',w1:'#eef3fc',w2:'#d3dbea',w3:'#a9b5cd',w4:'#7b88a6',w5:'#56617f',
 c0:'#e6ffff',c1:'#8ff6ff',c2:'#3fd8f2',c3:'#1ea2c4',c4:'#126e8c',y1:'#fff0a0',y2:'#ffd447',y3:'#c9930f'};
function mixHex(a,b,t){const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),c=s=>Math.round(((p>>s)&255)*(1-t)+((q>>s)&255)*t);return'#'+((1<<24)|(c(16)<<16)|(c(8)<<8)|c(0)).toString(16).slice(1)}
// 5-step ramps, light -> dark: index 0 highlight, 1 lit, 2 body, 3 shade, 4 deep shade
const WH=[C32.w0,C32.w1,C32.w2,C32.w3,C32.w4];
const ST=['#c4ccdc','#9aa6bd','#717d96','#4d5772','#353d57'];
const GLS=[C32.c0,C32.c1,C32.c2,C32.c3,C32.c4];
const GOLD=['#fff3a6','#ffd447','#e6b422','#c99a10','#8a6200'];
const LEAF=['#c6f79a','#7cdc62','#43b250','#2b8a3e','#1c6a2c'];
const ROCK=['#d2c6b4','#ad9b86','#8a7a6a','#6a5c4e','#4a4038'];
const ICE=['#ffffff','#e6f7ff','#bfe6ff','#8cc8ea','#5f9ccc'];
const PLASMA=['#fff4d0','#ffd36b','#ff9a3a','#d8601a','#8a3410'];
const LAVA=['#fff09a','#ffd447','#ff9a3a','#ff5a3d','#b02818'];
// accent per building type: [light, mid, dark]; AR(k) widens it to a 5-step ramp
const ACC={
 hab:['#8fb6ff','#3d68dc','#2a49a6'],arc:['#a89cff','#5a4fd6','#3a3296'],spire:['#8fd8ff','#3aa0e8','#1f68a8'],ring:['#c9c0ff','#8a7ce8','#5a4cb0'],
 solar:['#ffe27a','#e6b422','#a87a0a'],reactor:['#ffb066','#f07a26','#a84a12'],anti:['#ff9ae8','#e03ac8','#9a1e8a'],dyson:['#ffe9a0','#ffc42e','#c98a10'],
 mine:['#e0aa70','#a8693a','#6e4223'],drill:['#f0c890','#c88a46','#86561e'],harv:['#b8c8dc','#7890ac','#4c6078'],quant:['#e6b0ff','#b860e8','#7a32a8'],
 lab:['#d29cff','#9a4fe6','#6630a8'],uni:['#ddc4ff','#a37ce8','#6e4cb0'],qins:['#ffa8d8','#e05aa8','#a02e78'],
 market:['#ff96aa','#e0506e','#a02e4a'],gex:['#ffd98a','#e8a83a','#a86e14'],port:['#94f2d6','#2ec8a0','#1a8a6c'],cargo:['#ffa878','#e66a3a','#a43e1a'],factory:['#ecdc7a','#b89c2a','#7a6414'],
 farm:['#96ea8e','#3fb85a','#257a3a'],park:['#ccf27e','#7cc83a','#4a8a22'],terra:['#86ecc6','#2ab88a','#18805c'],biox:['#b4ff78','#5ad03a','#2e8a1e'],
 oxy:['#a4f2ff','#38c8e0','#1e88a0'],ice:['#e0f6ff','#8cc8ea','#4f8ab0'],med:['#ff9494','#e83a4a','#a01e30'],
 rmx:['#ffa478','#c8502a','#82301a'],
 stall:['#ffb4a0','#e8664e','#a83c2c'],refin:['#ffd08a','#e88a2a','#a0520e'],shield:['#a8fff0','#2fc8b0','#1a7a6c'],gravx:['#d8c4ff','#9a72e8','#5e3fb0'],sulfx:['#fff0a0','#e8b820','#9a7410'],orb:['#c8f4ff','#4ab4e8','#2a6a9a'],merge:['#d6f5ff','#38bdf8','#0e6a9a'],wh:['#ffe08a','#d8a82a','#8a6a10'],fab:['#a8e6ff','#3a9ccc','#215e84'],ext:['#86f2dc','#20b89a','#127a66'],store:['#cdd8ea','#8a9ab4','#56647e'],relay:['#a6ecff','#22b8f0','#1478a8'],split:['#ecbaff','#b35cf0','#7330a8'],magx:['#ffb894','#ff5a3d','#b02818'],he3:['#ffcf94','#ff9f43','#b8661a'],gate:['#dcc0ff','#a070ff','#6a3ad8']};
const AR=k=>{const a=ACC[k];return[mixHex(a[0],'#ffffff',.4),a[0],a[1],a[2],mixHex(a[2],C32.o,.45)]};

// ---- drawing helpers (r = fillRect in sprite px) ----
const band5=L=>L>.72?0:L>.4?1:L>.05?2:L>-.3?3:4;
// a round body lit from the top-left (sphere, dome, disc): ellipse cx,cy,rx,ry, only rows y0..y1
function ball(r,cx,cy,rx,ry,R,y0=-1e9,y1=1e9){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++){if(y<y0||y>y1)continue;for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;if(d>1)continue;r(x,y,1,1,R[band5(-.5*nx-.6*ny+.62*Math.sqrt(1-d))])}}}
// something that glows from its centre outwards (lava, a portal, a star): brightest in the middle
function glow(r,cx,cy,rx,ry,R){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=Math.sqrt(nx*nx+ny*ny);if(d>1)continue;r(x,y,1,1,R[d<.3?0:d<.55?1:d<.78?2:3])}}
// the side of an upright cylinder, columns x..x+w-1, rows y..y+h-1
function cyl(r,x,y,w,h,R){for(let i=0;i<w;i++){const nx=(i+.5-w/2)/(w/2);r(x+i,y,1,h,R[band5(-.6*nx+.55*Math.sqrt(Math.max(0,1-nx*nx)))])}}
// a block seen from above and in front: roof (rh rows), accent rim (2 rows), wall (wh rows). Returns the wall's first row.
function box(r,A,x,y,w,rh,wh){const C=C32,rs=Math.max(2,Math.round(w*.2));
 if(rh>0){r(x,y,w,rh,C.w1);r(x+1,y,Math.round(w*.45),1,C.w0);r(x,y,1,rh,C.w0);r(x+w-rs,y,rs,rh,C.w2);if(rh>2)r(x,y+rh-1,w,1,C.w2)}
 const ry=y+rh;r(x,ry,w,2,A[2]);r(x,ry,Math.round(w*.45),1,A[1]);r(x+w-rs,ry,rs,2,A[3]);
 const wy=ry+2;if(wh>0){r(x,wy,w,wh,C.w2);r(x,wy,1,wh,C.w1);r(x+w-rs,wy,rs,wh,C.w3);r(x+w-1,wy,1,wh,C.w4)}
 return wy}
// the accent band along the bottom of a wall (3 rows)
function band(r,A,x,y,w){r(x,y,w,2,A[3]);r(x,y,Math.round(w*.45),1,A[2]);r(x+1,y+2,w-2,1,A[4])}
function win(r,x,y,w,h){const C=C32;r(x-1,y-1,w+2,h+2,'#1d2f70');r(x,y,w,h,C.c3);r(x,y,w,1,C.c2);r(x,y+h-1,w,1,C.c4);r(x,y,1,1,C.c0)}
function winY(r,x,y,w,h){r(x-1,y-1,w+2,h+2,'#3a2a10');r(x,y,w,h,'#ffc84a');r(x,y,w,1,'#ffe69a');r(x,y+h-1,w,1,'#d0901a');r(x,y,1,1,'#fff8d8')}
function door(r,A,x,y,w,h){r(x,y,w,h,C32.w5);r(x,y,w,1,C32.w4);r(x+1,y+1,w-2,h-1,'#45506c');r(x+(w>>1),y+2,1,1,A[1])}
function stripes(r,x,y,n,gap){for(let k=0;k<n;k++){r(x+k*gap,y,2,2,C32.y2);r(x+k*gap+1,y+1,1,1,C32.y3)}}
// a steel plinth: lit top edge, front, darker right end
function plinth(r,x,y,w,h){const rs=Math.max(2,Math.round(w*.2));r(x,y,w,1,C32.w3);r(x,y+1,w,h-1,ST[2]);r(x,y+1,w,1,ST[1]);r(x+w-rs,y,rs,h,ST[3])}
// a straight line of px (for struts, legs, cables)
function line(r,x0,y0,x1,y1,c,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);r(x,y,t,t,c)}}

function outline32(c){const x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H),p=d.data,src=new Uint8ClampedArray(p);
 const a=(i,j)=>i<0||j<0||i>=W||j>=H?0:src[(j*W+i)*4+3]>100;   // see-through things (beams, haze) get no outline
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=(j*W+i)*4;if(src[o+3]>100)continue;if(a(i-1,j)||a(i+1,j)||a(i,j-1)||a(i,j+1)){p[o]=0x14;p[o+1]=0x1a;p[o+2]=0x33;p[o+3]=255}}
 x.putImageData(d,0,0)}
// a 32-px-wide sprite: f(r, accent ramp, ctx) paints it, then the navy outline is added.
// lights: small [x,y,w,h] (windows, lamps) that glow at night; big glowing parts are bright already and stay off it.
// fx(r,i,t,g): a live animation drawn over it every frame (sprite px); g is the building (level, stock ...). core: the rect pulseFx brightens.
function spr32(h,k,f,lights,fx,core){const c=document.createElement('canvas');c.width=32;c.height=h;const x=c.getContext('2d');const r=(a,b,w,hh,col)=>{x.fillStyle=col;x.fillRect(a,b,w,hh)};f(r,k?AR(k):null,x);outline32(c);c.lights=lights||[];c.fx=fx||null;c.core=core||null;return c}
const clearPx=(x,a,b)=>x.clearRect(a,b,1,1);
// the generic "core pulses" animation, on a sprite's core rect
const pulseFx=sp=>(r,i,t)=>{const L=sp().core,a=.25+.25*Math.sin(t*4+i);r(L[0]-1,L[1]-1,L[2]+2,L[3]+2,`rgba(255,255,255,${a.toFixed(2)})`)};

// the colour of each crystal (Storage gauges, beam sparks): light, body, dark
const CRYCOL={lq:['#ffffff','#e8ecff','#b6bfe8'],rm:['#ffffff','#d6dce8','#8a94aa'],ice:['#ffffff','#bfe6ff','#6fb0e0'],mag:['#fff09a','#ff9a3a','#d8501a'],he:['#fff3a6','#ffb347','#c9761a'],bio:['#eaffd0','#7cff9e','#2f9a4f']};
// solar panel rows: left and right edge of the tilted panel at row y (3..17)
const solL=y=>7-Math.floor((y-3)/4),solR=y=>28-Math.floor((y-3)/4);

// ================= BUILDINGS =================
const SPR={
 // ---- tier 0 ----
 hab:spr32(32,'hab',(r,A)=>{const C=C32;
  r(5,27,3,3,ST[2]);r(5,27,1,3,ST[1]);r(24,27,3,3,ST[3]);r(24,27,1,3,ST[2]);                       // feet
  r(2,16,28,8,C.w2);r(2,16,1,8,C.w1);r(26,16,4,8,C.w3);r(28,16,2,8,C.w4);                           // wall, right end darker
  r(2,24,28,2,A[3]);r(2,24,10,1,A[2]);r(3,26,26,1,A[4]);                                             // bottom band
  r(6,5,20,1,C.w1);r(4,6,24,1,C.w1);r(3,7,26,7,C.w1);                                               // roof
  r(6,6,9,1,C.w0);r(4,7,8,2,C.w0);r(4,9,3,2,C.w0);r(24,7,5,7,C.w2);r(27,8,2,6,C.w3);r(3,13,26,1,C.w2);
  r(15,8,6,3,A[2]);r(15,8,6,1,A[3]);r(16,10,4,1,A[1]);                                              // roof hatch
  r(2,14,28,2,A[2]);r(2,14,12,1,A[1]);r(26,14,4,2,A[3]);                                            // rim
  door(r,A,5,16,5,8);win(r,13,18,4,3);win(r,19,18,4,3);stripes(r,13,22,3,4);
  r(22,1,1,4,ST[1]);r(22,1,1,1,C.c1);r(24,3,1,2,ST[2]);                                             // antennas
 },[[13,18,4,3],[19,18,4,3],[7,18,1,1]]),
 solar:spr32(30,'solar',(r,A)=>{const C=C32;
  r(15,20,2,6,ST[2]);r(15,20,1,6,ST[1]);r(14,20,4,1,A[2]);                                          // post, collar
  r(9,25,14,1,C.w3);r(9,26,14,2,ST[2]);r(9,26,14,1,ST[1]);r(20,25,3,3,ST[3]);r(11,26,2,1,A[1]);    // foot plate
  for(let y=3;y<=17;y++){const L=solL(y),R=solR(y);r(L,y,R-L+1,1,'#2a49a6');r(L,y,1,1,C.w2);r(R,y,1,1,C.w3)
   for(let k=1;k<4;k++)r(L+k*5+(k>1?1:0),y,1,1,'#3d68dc')}                                          // cells, grid
  for(const y of[8,13])r(solL(y)+1,y,solR(y)-solL(y)-1,1,'#3d68dc');
  for(let y=4;y<=7;y++)r(solL(y)+1,y,4,1,'#3d68dc');r(solL(4)+1,4,2,1,'#6f9bff');                   // sky glare
  r(solL(3),3,solR(3)-solL(3)+1,1,A[1]);                                                             // top frame
  r(solL(17),18,solR(17)-solL(17)+1,1,A[2]);r(solL(17)+1,19,solR(17)-solL(17),1,A[3]);              // frame edge
 },[[11,26,2,1]],(r,i,t)=>{const sx=Math.floor((t*10+i*7)%60);if(sx>=22)return;for(let y=4;y<=16;y++){const x=solL(y)+1+sx+Math.floor((17-y)/3);if(x<solR(y))r(x,y,1,1,'rgba(255,255,255,.45)')}}),
 oxy:spr32(36,'oxy',(r,A)=>{const C=C32;
  plinth(r,3,30,26,4);stripes(r,5,32,2,4);
  cyl(r,6,9,18,21,WH);ball(r,15,8,9,4,WH,4,8);                                                       // tank and cap
  r(6,9,18,2,A[2]);r(6,9,6,1,A[1]);r(21,9,3,2,A[3]);                                                 // rings
  r(11,13,8,12,'#1d2f70');r(12,14,6,10,C.c4);r(12,17,6,7,C.c2);r(12,17,6,1,C.c1);r(12,17,1,7,C.c1); // gauge
  r(14,20,1,1,C.c0);r(16,22,1,1,C.c0);r(15,18,1,1,C.c0);
  r(6,26,18,2,A[2]);r(6,26,6,1,A[1]);r(21,26,3,2,A[3]);
  r(14,1,2,3,ST[2]);r(14,1,1,3,ST[1]);r(14,1,2,1,C.c1);                                              // valve
  r(24,17,4,2,ST[1]);r(24,18,4,1,ST[2]);                                                             // pipe, pump box
  r(25,19,5,11,C.w2);r(25,19,5,1,C.w1);r(28,20,2,10,C.w3);r(26,22,2,2,A[1]);r(26,22,1,1,A[0]);
 },[[12,17,6,7],[26,22,2,2]]),
 farm:spr32(32,'farm',(r,A)=>{const C=C32;
  r(2,21,28,6,C.w2);r(2,21,28,1,C.w1);r(25,21,5,6,C.w3);r(28,21,2,6,C.w4);                          // base wall
  band(r,A,2,26,28);door(r,A,13,22,6,4);r(4,23,6,2,A[2]);r(4,23,6,1,A[1]);r(22,23,2,2,A[1]);         // sign, lamp
  const top=x=>{const d=Math.min(x-3,28-x);return d>=8?4:[16,11,9,7,6,5,5,4][d]};
  for(let x=3;x<=28;x++){const y0=top(x);r(x,y0,1,21-y0,x<9?'#3a8f9e':x>23?'#1d4c5c':'#2a6a78');r(x,y0,1,1,C.w1)} // glass dome
  ball(r,8,18,3,3,LEAF);ball(r,15.5,16,4,5,LEAF);ball(r,23,18,3,3,LEAF);                             // crops
  r(8,17,1,1,C.y2);r(15,14,1,1,C.y2);r(23,17,1,1,C.y2);
  for(const x of[10,16,22])r(x,top(x),1,21-top(x),C.w2);                                             // ribs
  r(6,8,1,1,C.c0);r(5,9,1,2,C.c1);r(8,6,2,1,C.w0);
 },[[22,23,2,2]]),
 mine:spr32(32,'mine',(r,A)=>{const C=C32;
  ball(r,14,22,12,8,ROCK,14,29);                                                                     // the rock
  r(8,18,2,2,C.c2);r(8,18,1,1,C.c0);r(20,24,2,1,C.c2);r(18,17,1,1,C.c1);                            // ore
  r(10,22,9,7,'#2a2420');r(11,21,7,1,'#2a2420');                                                     // tunnel
  r(9,21,1,8,A[2]);r(19,21,1,8,A[3]);r(9,20,11,1,A[1]);r(10,21,9,1,A[2]);r(14,22,1,1,C.y2);         // timber frame, lamp
  r(13,27,3,2,'#5a4a3a');r(13,27,3,1,'#8a7a6a');                                                     // rails
  r(23,5,1,12,ST[1]);r(28,5,1,12,ST[3]);line(r,23,8,28,12,ST[2]);line(r,28,8,23,12,ST[2]);          // derrick
  r(22,3,8,3,A[2]);r(22,3,8,1,A[1]);r(27,3,3,3,A[3]);r(25,6,1,10,ST[0]);                            // head, cable
  r(3,25,6,4,A[3]);r(3,25,6,1,A[2]);r(4,24,4,1,'#c9a46a');r(5,23,2,1,C.c2);r(4,29,1,1,ST[3]);r(7,29,1,1,ST[3]); // ore cart
 },[[14,22,1,1]]),
 // ---- 3.5 mining and automation ----
 ext:spr32(36,'ext',(r,A)=>{const C=C32;
  for(const [x,y,h] of[[3,27,6],[6,25,8],[23,26,7],[26,28,5]]){r(x,y,2,h,C.c2);r(x,y,1,h,C.c0);r(x+1,y+1,1,h-1,C.c3)}      // the deposit's crystals
  plinth(r,6,28,20,5);stripes(r,8,30,3,4);
  const wy=box(r,A,8,10,16,3,13);win(r,11,wy+2,6,5);r(11,wy+4,6,3,C.c2);r(12,wy+5,1,1,C.c0);r(15,wy+6,1,1,C.c0); // hopper with crystals
  r(19,wy+2,3,9,A[3]);r(19,wy+2,1,9,A[2]);                                                            // chute
  cyl(r,13,3,6,7,ST);r(12,6,8,1,A[2]);r(15,1,2,2,A[0]);                                               // drill motor, light
  r(24,17,4,2,ST[1]);r(26,19,2,8,ST[2]);r(26,19,1,8,ST[1]);                                           // arm into the ground
 },[[11,17,6,5]],(r,i,t)=>{if(Math.floor(t*4+i)%2)r(15,1,2,2,'#ffffff');const k=Math.floor((t*3+i)%6);if(k<2)r(7+k*16,26-k,1,1,'#ffffff')}),
 store:spr32(35,'store',(r,A)=>{const C=C32;
  const wy=box(r,A,2,12,28,6,11);
  r(5,13,6,4,C.w2);r(5,13,6,1,C.w3);r(13,13,6,4,C.w2);r(13,13,6,1,C.w3);r(21,13,5,4,C.w3);r(21,13,5,1,C.w4);   // roof hatches
  r(5,wy+1,16,9,'#1d2f70');r(6,wy+2,14,7,'#0B101B');for(let x=9;x<20;x+=4)r(x,wy+2,1,7,'#17223a');    // fill gauge (filled by fx)
  door(r,A,23,wy+3,4,8);band(r,A,2,31,28);
  r(14,6,4,6,ST[2]);r(14,6,1,6,ST[1]);r(13,5,6,2,A[2]);r(13,5,6,1,A[1]);                              // vent stack
 },[],(r,i,t,g)=>{if(!g||typeof g.st!=='number')return;const cap=STCAP[g.l]||100,k=Math.max(0,Math.min(1,g.st/cap)),h=Math.round(k*7),col=(CRYCOL[PLANETS[S.cur].u]||CRYCOL.lq);
  if(h>0){r(6,29-h,14,h,col[1]);r(6,29-h,14,1,col[0]);r(6,28,14,1,col[2])}if(k>=.98&&Math.floor(t*3)%2)r(6,22,14,7,'rgba(248,113,113,.45)')}),
 relay:spr32(50,'relay',(r,A)=>{const C=C32;
  plinth(r,7,42,18,6);r(9,40,14,2,C.w2);r(9,40,14,1,C.w1);
  cyl(r,13,14,6,27,ST);for(const y of[20,28,36])r(13,y,6,1,A[2]);                                    // mast
  line(r,9,40,14,30,ST[1]);line(r,22,40,17,30,ST[3]);                                                // struts
  ball(r,16,12,7,3,WH,9,14);r(9,12,14,2,A[2]);r(9,12,5,1,A[1]);r(19,12,4,2,A[3]);                   // emitter ring
  glow(r,16,7,4,4,['#ffffff',C.c0,C.c1,C.c2]);r(15,1,2,2,A[0]);                                      // emitter orb
 },[],(r,i,t)=>{const a=.25+.25*Math.sin(t*5+i);r(11,3,10,9,'rgba(143,246,255,'+a.toFixed(2)+')')}),
 split:spr32(34,'split',(r,A)=>{const C=C32;
  const wy=box(r,A,3,18,26,4,7);win(r,6,wy+2,4,2);door(r,A,19,wy+1,5,6);band(r,A,3,31,26);           // base block
  for(const [x,y] of[[5,15],[24,15],[8,9],[21,9]]){r(x,y,3,3,ST[2]);r(x,y,3,1,ST[1]);r(x+1,y-1,1,1,A[0])} // emitter knobs
  for(let y=3;y<=19;y++){const h=y<=11?(y-3):(19-y),w=Math.max(1,Math.round(h*.8));r(16-w,y,w,1,A[1]);r(16,y,w,1,A[3]);r(16,y,1,1,A[0])} // prism
  r(14,6,1,3,C.w0);
 },[[6,26,4,2]],(r,i,t)=>{const k=Math.floor((t*2+i)%4),P=[[6,14],[25,14],[9,8],[22,8]][k];r(P[0],P[1],1,1,'#ffffff')}),
 merge:spr32(36,'merge',(r,A)=>{const C=C32;
  const wy=box(r,A,4,20,24,4,7);win(r,7,wy+2,3,2);win(r,22,wy+2,3,2);door(r,A,14,wy+1,5,6);band(r,A,4,33,24);   // base block
  for(const [x,y,dx] of[[3,16,1],[26,16,-1],[6,10,1],[23,10,-1]]){r(x,y,3,3,ST[2]);r(x,y,3,1,ST[1]);for(let k=1;k<=4;k++)r(x+1+dx*k,y+1-(y<14?0:k>>1),1,1,A[2])}   // four intake arms
  for(let y=8;y<=20;y++){const w=Math.max(2,Math.round((y-8)*.75)+2);r(16-w,y,w,1,A[1]);r(16,y,w,1,A[3]);r(16-w,y,1,1,A[0])}   // funnel
  r(14,3,4,6,ST[2]);r(14,3,4,1,ST[1]);r(15,1,2,2,A[0]);r(15,4,1,4,C.w0);                                   // output nozzle
 },[[7,28,4,2]],(r,i,t)=>{const k=Math.floor((t*3+i)%5);if(k<4){const P=[[4,17],[27,17],[7,11],[24,11]][k];r(P[0],P[1],1,1,'#ffffff')}else r(15,1,2,1,'#ffffff')}),
 stall:spr32(30,'stall',(r,A)=>{const C=C32;
  r(4,26,24,2,ST[2]);r(4,26,24,1,ST[1]);r(6,28,2,1,ST[3]);r(24,28,2,1,ST[3]);                          // base, wheels
  const wy=box(r,A,4,15,24,3,8);                                                                       // the booth
  for(let k=0;k<6;k++){const x=4+k*4;r(x,9,4,5,k%2?C.w0:A[2]);r(x,14,2,1,k%2?C.w0:A[2]);r(x,9,4,1,k%2?C.w1:A[1])}  // striped awning
  r(4,8,24,1,A[3]);r(5,6,2,3,ST[2]);r(25,6,2,3,ST[3]);r(4,5,24,1,ST[1]);                              // frame
  r(7,wy+1,18,3,'#3a2a10');r(8,wy+1,3,2,C.y2);r(12,wy+1,3,2,'#7cff9e');r(16,wy+1,3,2,A[1]);r(20,wy+1,3,2,C.c2); // goods on the counter
  r(13,1,6,4,GOLD[2]);r(13,1,6,1,GOLD[0]);r(15,2,2,2,GOLD[4]);r(16,5,1,1,ST[2]);                       // little coin sign
 },[[8,19,15,2]]),
 refin:spr32(42,'refin',(r,A)=>{const C=C32;
  cyl(r,17,3,8,22,ST);r(16,3,10,2,ST[0]);r(17,9,8,1,A[2]);r(17,16,8,1,A[2]);                         // furnace stack
  r(18,18,6,5,'#3a1a08');r(19,19,4,3,PLASMA[2]);r(19,19,4,1,PLASMA[1]);r(20,20,2,1,PLASMA[0]);           // crucible glow
  r(4,14,9,8,ST[2]);r(4,14,9,1,ST[1]);r(5,12,7,2,ST[1]);r(6,10,5,2,C.c2);r(6,10,2,1,C.c0);r(12,17,5,2,ST[1]); // crystal hopper and feed pipe
  const wy=box(r,A,2,26,28,4,7);winY(r,5,wy+2,4,2);door(r,A,19,wy+1,5,6);stripes(r,11,wy+3,2,4);band(r,A,2,39,28);
 },[[19,19,4,3],[5,32,4,2]]),
 fab:spr32(38,'fab',(r,A)=>{const C=C32;
  const wy=box(r,A,2,16,28,5,10);
  r(6,8,4,8,ST[2]);r(6,8,1,8,ST[1]);line(r,8,8,16,4,ST[1],2);r(16,3,4,3,A[2]);r(17,6,2,3,ST[3]);r(17,9,2,1,C.c1);  // robot arm
  r(22,10,6,6,'#1d2f70');r(23,11,4,4,C.c3);r(23,11,4,1,C.c1);                                         // screen
  r(3,wy+6,26,3,ST[3]);r(3,wy+6,26,1,ST[2]);for(let x=5;x<28;x+=4)r(x,wy+7,1,1,ST[1]);                 // conveyor
  r(6,wy+4,4,2,'#2f8f5a');r(7,wy+4,1,1,C.y2);r(14,wy+4,4,2,ST[1]);r(14,wy+4,4,1,C.w1);r(21,wy+4,4,2,C.c2);r(22,wy+4,1,1,C.c0);   // parts on it
  win(r,5,wy+1,4,2);door(r,A,20,wy,5,4);band(r,A,2,35,28);
 },[[23,11,4,4],[5,22,4,2]],(r,i,t)=>{if(Math.floor(t*3+i)%2)r(17,9,2,1,'#ffffff')}),
 shield:spr32(38,'shield',(r,A)=>{const C=C32;
  for(let k=0;k<7;k++){r(3+k,15-2*k,1,2,'#5fe0ff');r(28-k,15-2*k,1,2,'#5fe0ff')}r(10,2,12,1,'#5fe0ff');            // the dome's edge
  cyl(r,13,7,6,14,ST);r(11,6,10,3,A[2]);r(12,5,8,1,A[1]);r(13,3,6,2,'#1a7a6c');r(14,1,4,3,'#5fe0ff');r(15,1,2,1,'#e6ffff');   // pylon and emitter
  const wy=box(r,A,3,21,26,4,8);win(r,6,wy+1,4,2);door(r,A,19,wy,5,4);stripes(r,11,wy+2,2,4);band(r,A,3,35,26);
 },[[14,1,4,3],[6,26,4,2]],(r,i,t)=>{if(Math.floor(t*4+i)%2)r(15,2,2,1,'#ffffff')}),
 wh:spr32(30,'wh',(r,A)=>{const C=C32;
  const wy=box(r,A,1,9,30,4,12);
  for(const x of[4,17]){r(x,wy+1,11,9,ST[3]);for(let y=wy+2;y<wy+10;y+=2)r(x,y,11,1,ST[2]);r(x,wy+1,11,1,A[1])}      // roll-up doors
  r(9,3,6,6,'#a0703a');r(9,3,6,1,'#c89058');r(11,3,1,6,'#6a4a22');r(17,5,5,4,'#a0703a');r(17,5,5,1,'#c89058');   // crates on the roof
  stripes(r,4,wy+11,6,4);band(r,A,1,27,30);
 },[[5,22,3,1],[18,22,3,1]]),
 gravx:spr32(40,'gravx',(r,A)=>{const C=C32;
  r(8,4,2,22,ST[2]);r(22,4,2,22,ST[2]);r(8,4,16,2,ST[1]);r(10,10,12,1,ST[3]);r(10,17,12,1,ST[3]);                 // derrick
  for(let k=0;k<3;k++){r(12+k*3,7+((k*5)%9),3,3,A[1]);r(13+k*3,8+((k*5)%9),1,1,'#f0e6ff')}                       // floating ore
  r(15,6,2,22,'#4a3a6a');r(14,26,4,3,A[2]);
  const wy=box(r,A,3,27,26,3,6);win(r,6,wy+1,4,2);door(r,A,20,wy,5,4);band(r,A,3,37,26);
 },[[13,8,1,1],[6,30,4,2]],(r,i,t)=>{const o=Math.round(Math.sin(t*2+i)*1.5);r(12,12+o,3,3,'#b48cff');r(13,13+o,1,1,'#ffffff')}),
 sulfx:spr32(36,'sulfx',(r,A)=>{const C=C32;
  r(4,30,24,3,'rgba(255,240,200,.35)');                                                                     // cloud under it
  cyl(r,5,10,7,12,[A[0],A[1],A[1],A[2],A[3]||A[2]]);cyl(r,20,10,7,12,[A[0],A[1],A[1],A[2],A[3]||A[2]]);r(5,9,7,1,A[0]);r(20,9,7,1,A[0]);   // sulfur tanks
  r(12,14,8,3,ST[2]);r(14,4,4,10,ST[1]);r(13,2,6,2,A[2]);r(15,0,2,2,'#ffe14a');                                  // skimmer mast
  const wy=box(r,A,2,22,28,3,6);winY(r,6,wy+1,4,2);door(r,A,19,wy,5,4);band(r,A,2,33,28);
 },[[15,0,2,2],[6,26,4,2]],(r,i,t)=>{if(Math.floor(t*3+i)%2)r(15,0,2,1,'#ffffff')}),
 orb:spr32(44,'orb',(r,A)=>{const C=C32;
  r(14,8,4,24,ST[2]);r(14,8,1,24,ST[1]);r(11,14,10,2,ST[3]);r(11,22,10,2,ST[3]);                                // launch mast
  for(let k=0;k<5;k++){r(6+k,6-Math.min(k,4)+4,1,1,A[1]);r(25-k,6-Math.min(k,4)+4,1,1,A[1])}r(10,5,12,2,A[1]);r(11,4,10,1,A[0]);  // dish
  r(15,0,2,4,'#9ff6ff');r(14,1,4,2,'#e6ffff');                                                                   // emitter
  const wy=box(r,A,2,30,28,4,7);win(r,5,wy+1,4,2);door(r,A,13,wy+1,6,5);win(r,23,wy+1,4,2);band(r,A,2,41,28);
 },[[14,1,4,2],[5,35,4,2],[23,35,4,2]],(r,i,t)=>{if(Math.floor(t*4+i)%2){r(15,0,2,1,'#ffffff');r(13,2,6,1,'#9ff6ff')}}),
 // ---- tier 1 ----
 market:spr32(34,'market',(r,A)=>{const C=C32;
  const wy=box(r,A,2,13,28,5,11);
  for(let k=0;k<7;k++){const x=2+k*4;r(x,wy,4,4,k%2?C.w0:A[2]);r(x,wy+4,2,1,k%2?C.w0:A[2])}         // awning, scalloped
  r(26,wy,4,5,'rgba(20,26,51,.25)');
  win(r,5,wy+6,11,3);r(6,wy+7,2,1,C.y2);r(9,wy+7,2,1,A[1]);r(12,wy+7,2,1,'#7cff9e');                // shop window, goods
  door(r,A,20,wy+5,5,6);band(r,A,2,30,28);
  r(15,8,2,5,ST[2]);ball(r,16,6,5,5,GOLD);r(15,3,2,6,GOLD[4]);r(15,3,1,6,GOLD[3]);                    // coin sign
  r(4,14,5,3,'#c9a46a');r(4,14,5,1,'#e8c890');r(8,14,1,3,'#a8844a');                                 // crate on the roof
 },[[5,26,11,3]]),
 lab:spr32(40,'lab',(r,A)=>{const C=C32;
  r(12,2,9,1,C.w1);r(10,3,13,1,C.w1);r(9,4,15,2,C.w1);r(9,6,15,1,C.w2);r(10,7,13,1,C.w3);r(12,8,9,1,C.w4); // dish
  r(11,3,6,1,C.w0);r(11,4,11,1,C.w4);r(11,5,11,1,C.w3);r(15,5,2,1,ST[3]);r(17,3,1,2,ST[2]);r(18,2,1,1,A[0]);
  r(15,9,3,5,ST[2]);r(15,9,1,5,ST[1]);
  const wy=box(r,A,2,14,28,7,13);
  r(5,16,6,3,A[2]);r(5,16,6,1,A[1]);r(10,16,1,3,A[3]);r(26,15,1,1,A[0]);                              // roof panel, beacon
  win(r,4,wy+2,4,3);win(r,10,wy+2,4,3);win(r,16,wy+2,4,3);door(r,A,20,wy+6,5,7);stripes(r,4,wy+9,3,4);
  band(r,A,2,36,28);
 },[[4,25,4,3],[10,25,4,3],[16,25,4,3]]),
 park:spr32(32,'park',(r,A,x)=>{const C=C32;
  r(2,24,28,4,C.w2);r(2,24,28,1,C.w1);r(25,24,5,4,C.w3);r(28,24,2,4,C.w4);band(r,A,2,27,28);
  const top=x=>Math.round(24-19*Math.sqrt(Math.max(0,1-((x+.5-16)/13.5)**2)));
  for(let x=3;x<=28;x++){const y0=top(x);if(y0<24)r(x,y0,1,24-y0,x<10?'#5fb8c8':x>22?'#2f7a8c':'#4698aa')} // glass
  ball(r,8,21,4,3,LEAF);ball(r,24,21,4,3,LEAF);r(15,15,2,9,'#7a5532');r(15,15,1,9,'#9a7548');       // bushes, trunk
  ball(r,16,12,7,6,LEAF);r(8,19,1,1,'#ff9cec');r(23,19,1,1,C.y2);r(12,22,1,1,C.w0);r(20,22,1,1,'#ff9cec');
  for(let x=3;x<=28;x++){const y0=top(x);if(y0<24)r(x,y0,1,1,C.w1)}                                  // white rim
  r(6,10,1,1,C.c0);r(7,9,1,1,C.c0);r(5,12,1,1,C.c1);r(9,7,2,1,C.w0);
  r(6,25,1,1,A[0]);r(14,25,4,1,A[1]);
 },[[6,25,1,1]]),
 drill:spr32(44,'drill',(r,A)=>{const C=C32;
  r(9,5,2,26,ST[1]);r(21,5,2,26,ST[3]);                                                              // tower legs
  for(let y=7;y<28;y+=6){line(r,11,y,20,y+5,ST[2]);line(r,20,y,11,y+5,ST[3])}
  cyl(r,14,6,4,26,ST);r(14,14,4,1,A[2]);r(14,22,4,1,A[2]);                                           // drill pipe
  r(8,2,16,3,A[2]);r(8,2,16,1,A[1]);r(20,2,4,3,A[3]);r(15,1,2,1,'#ff5a5f');                          // crown, warning light
  const wy=box(r,A,3,30,26,4,6);door(r,A,6,wy,5,6);stripes(r,14,wy+2,3,4);r(26,wy+1,2,2,C.y2);      // base
  r(3,42,26,1,A[4]);
 },[[15,1,2,1]],(r,i,t)=>{if(Math.floor(t*2+i)%2)r(15,1,2,1,'#ffd2d2')}),
 // ---- tier 2 ----
 reactor:spr32(44,'reactor',(r,A)=>{const C=C32;
  r(2,33,28,4,C.w2);r(2,33,28,1,C.w1);r(24,33,6,4,C.w3);                                             // platform
  r(2,37,28,4,ST[2]);r(2,37,28,1,ST[1]);r(24,37,6,4,ST[3]);r(3,41,26,1,ST[4]);
  for(let k=0;k<5;k++)r(4+k*5,39,2,1,C.y2);
  r(3,28,3,5,C.w2);r(3,28,1,5,C.w1);r(26,28,3,5,C.w3);r(28,28,1,5,C.w4);r(4,30,1,1,A[0]);r(27,30,1,1,A[0]); // legs
  r(11,10,10,24,PLASMA[4]);r(12,10,8,24,PLASMA[3]);r(13,10,6,24,PLASMA[2]);r(14,10,4,24,PLASMA[1]);r(15,10,1,24,PLASMA[0]); // core
  r(12,11,1,4,PLASMA[1]);
  r(6,9,5,25,C.w2);r(6,9,2,25,C.w1);r(21,9,5,25,C.w3);r(24,9,2,25,C.w4);                            // pillars
  r(6,20,5,1,A[2]);r(21,20,5,1,A[3]);r(8,14,2,2,C.y2);r(8,14,1,1,C.y1);r(22,25,2,2,C.y2);
  r(8,2,16,1,C.w1);r(5,3,22,1,C.w1);r(4,4,24,4,C.w1);r(5,8,22,1,C.w2);                              // top ring
  r(6,4,3,1,C.w0);r(8,3,4,1,C.w0);r(23,4,4,4,C.w2);r(25,5,2,3,C.w3);
  r(10,4,12,3,PLASMA[3]);r(11,4,10,2,PLASMA[2]);r(13,4,6,1,PLASMA[0]);
  r(5,9,21,1,A[2]);r(5,9,8,1,A[1]);r(21,9,5,1,A[3]);
 },[[8,14,2,2],[22,25,2,2]],pulseFx(()=>SPR.reactor),[14,12,4,20]),
 factory:spr32(36,'factory',(r,A)=>{const C=C32;
  cyl(r,22,2,4,16,ST);r(21,2,6,1,ST[0]);r(22,6,4,1,A[2]);r(22,12,4,1,A[2]);                         // chimney
  for(let k=0;k<3;k++){const x0=2+k*9;for(let j=0;j<6;j++)r(x0+6-j,12+j,j+2,1,j<2?C.w0:C.w1);      // sawtooth roof
   r(x0+8,12,1,6,C.c3);r(x0+8,12,1,1,C.c1);r(x0,17,9,1,C.w2)}
  r(29,12,1,6,C.w2);
  const wy=box(r,A,2,18,28,0,11);
  winY(r,4,wy+2,4,3);winY(r,10,wy+2,4,3);winY(r,16,wy+2,4,3);door(r,A,22,wy+4,5,7);stripes(r,4,wy+8,4,4);
  band(r,A,2,31,28);
 },[[4,22,4,3],[10,22,4,3],[16,22,4,3]]),
 med:spr32(35,'med',(r,A)=>{const C=C32;
  const wy=box(r,A,2,10,28,7,12);
  r(14,11,4,5,A[2]);r(11,12,10,3,A[2]);r(11,12,10,1,A[1]);r(14,11,4,1,A[1]);                         // cross on the roof
  r(24,4,1,6,ST[1]);r(24,4,1,1,A[0]);
  r(5,wy+2,2,7,A[2]);r(3,wy+4,6,3,A[2]);r(5,wy+2,1,7,A[1]);r(3,wy+4,6,1,A[1]);                      // cross sign
  win(r,12,wy+2,4,3);win(r,18,wy+2,4,3);door(r,A,13,wy+7,6,5);r(22,wy+8,3,2,A[1]);
  band(r,A,2,31,28);
 },[[12,21,4,3],[18,21,4,3]]),
 cargo:spr32(44,'cargo',(r,A)=>{const C=C32;
  r(3,33,26,2,ST[0]);r(3,33,26,1,C.w1);plinth(r,2,35,28,6);for(let k=0;k<5;k++)r(4+k*5,34,2,1,C.y2); // pad
  r(23,6,1,27,ST[1]);r(27,6,1,27,ST[3]);for(let y=8;y<30;y+=5)line(r,23,y,27,y+4,ST[2]);              // gantry
  r(18,8,10,2,A[2]);r(18,8,10,1,A[1]);r(25,4,1,2,ST[1]);r(25,4,1,1,'#ff6b6b');
  ball(r,15.5,11,3.5,7,WH,4,11);cyl(r,12,11,7,20,WH);                                                // rocket
  r(12,16,7,2,A[2]);r(12,16,3,1,A[1]);r(17,16,2,2,A[3]);r(15,13,2,2,C.c2);r(15,13,1,1,C.c0);
  r(9,26,3,6,A[2]);r(9,26,1,6,A[1]);r(19,26,3,6,A[3]);r(13,31,5,2,ST[2]);
  r(3,28,6,5,'#c9a46a');r(3,28,6,1,'#e8c890');r(7,28,2,5,'#a8844a');r(4,30,4,1,'#8a6a3a');           // crates
 },[[15,13,2,2],[25,4,1,1]]),
 rmx:spr32(38,'rmx',(r,A)=>{const C=C32;
  ball(r,16,32,13,5,['#c06a42','#a5502f','#8a4428','#6a2e1b','#4a1f12'],27,36);                      // Mars rock
  cyl(r,5,8,4,22,WH);cyl(r,23,8,4,22,WH);cyl(r,14,8,4,22,ST);                                       // pillars, drill rod
  for(let y=26;y<30;y+=2)r(14,y,4,1,ST[0]);
  r(4,5,24,3,A[2]);r(4,5,24,1,A[1]);r(23,5,5,3,A[3]);r(15,3,2,2,C.y2);r(15,3,1,1,C.y1);             // beam, light
  r(5,15,4,1,A[2]);r(23,15,4,1,A[3]);
  const MET=['#ffffff','#e0e6f0','#b8c2d6','#8a94aa','#5c667c'];ball(r,6,32,3,2,MET);ball(r,26,33,3,2,MET);
 },[[15,3,2,2]]),
 // ---- tier 3 ----
 arc:spr32(58,'arc',(r,A)=>{const C=C32;
  box(r,A,7,4,18,4,30);                                                                              // tower
  for(let y=12;y<34;y+=4)for(const x of[9,13,17]){r(x,y,2,2,C.c3);r(x,y,1,1,C.c1)}
  r(7,22,18,1,A[2]);r(15,1,2,3,ST[1]);r(15,1,1,1,A[0]);
  const wy=box(r,A,2,36,28,4,12);                                                                    // lower block
  for(const x of[4,9,14])win(r,x,wy+2,3,2);door(r,A,20,wy+5,5,7);stripes(r,4,wy+7,3,4);
  band(r,A,2,54,28);
 },(()=>{const L=[];for(let y=12;y<34;y+=4)for(const x of[9,13,17])L.push([x,y,2,2]);for(const x of[4,9,14])L.push([x,44,3,2]);return L})()),
 port:spr32(52,'port',(r,A)=>{const C=C32;
  r(3,38,26,4,ST[0]);r(3,38,26,1,C.w1);r(24,38,5,4,ST[1]);plinth(r,2,42,28,6);                        // landing pad
  r(6,39,14,1,A[2]);r(6,41,14,1,A[3]);r(6,39,1,3,A[2]);r(19,39,1,3,A[3]);r(12,40,2,1,C.y2);         // pad marks
  cyl(r,23,12,6,27,WH);r(23,20,6,1,A[2]);r(23,30,6,1,A[2]);                                          // control tower
  r(20,7,11,6,C.c3);r(20,7,11,1,C.c1);r(20,7,1,6,C.c1);r(28,8,3,5,C.c4);r(20,12,11,1,A[3]);r(21,6,9,1,C.w1);r(20,5,11,1,A[2]);
  r(25,1,1,4,ST[1]);r(25,1,1,1,'#ff6b6b');
  ball(r,11.5,22,3.5,6,WH,16,22);cyl(r,8,22,7,14,WH);r(8,26,7,2,A[2]);r(8,26,3,1,A[1]);             // shuttle
  r(10,23,3,2,C.c2);r(10,23,1,1,C.c0);r(5,31,3,6,A[2]);r(15,31,3,6,A[3]);r(9,36,5,1,ST[2]);
 },[[21,9,8,2],[10,23,3,2]],(r,i,t)=>{if((t+i)%7<1.2){r(9,37,5,1,'#ffb347');r(10,38,3,1+Math.floor(t*20)%2,'#ffd447')}}),
 uni:spr32(42,'uni',(r,A)=>{const C=C32;
  ball(r,16,21,10,10,WH,11,20);r(15,12,2,9,A[3]);r(15,12,1,9,A[2]);                                  // observatory dome, slit
  line(r,17,12,22,7,ST[1],2);r(23,6,2,2,ST[0]);r(6,20,20,2,A[2]);r(6,20,8,1,A[1]);r(22,20,4,2,A[3]);
  const wy=box(r,A,2,22,28,5,8);                                                                     // hall
  for(const x of[3,9,15,21]){cyl(r,x,wy,3,8,WH)}
  for(const x of[6,12,18]){r(x,wy,3,8,'#45506c');r(x,wy+1,3,4,C.c3);r(x,wy+1,3,1,C.c1)}
  r(24,wy,6,8,C.w3);r(28,wy,2,8,C.w4);
  band(r,A,2,37,28);r(16,9,1,1,C.y2);
 },[[6,30,3,4],[12,30,3,4],[18,30,3,4]]),
 harv:spr32(40,'harv',(r,A)=>{const C=C32;
  ball(r,16,33,9,4,ROCK,29,37);r(12,32,2,1,C.c2);r(19,34,1,1,C.c1);                                  // asteroid on the ground
  for(let y=14;y<31;y++){const w=6+Math.floor((y-14)/3);r(16-w/2|0,y,w,1,'rgba(126,240,255,.28)')}  // tractor beam
  const rows=[[10,21],[7,24],[5,26],[3,28],[3,28],[3,28],[3,28],[5,26],[8,23]];
  rows.forEach(([a,b],j)=>{const y=4+j;r(a,y,b-a+1,1,j<2?C.w1:j>6?C.w3:C.w2);r(b-3,y,4,1,j<2?C.w2:C.w3)}); // hull
  r(4,6,6,1,C.w0);r(3,8,1,3,C.w0);r(3,9,26,2,A[2]);r(3,9,11,1,A[1]);r(24,9,5,2,A[3]);               // accent stripe
  win(r,13,5,6,2);r(13,13,6,1,C.c2);r(14,13,4,1,C.c0);                                               // cockpit, emitter
  r(1,9,2,3,ST[2]);r(29,9,2,3,ST[3]);r(1,12,2,1,C.c2);r(29,12,2,1,C.c2);                             // engines
 },[[13,5,6,2],[13,13,6,1]]),
 ice:spr32(38,'ice',(r,A)=>{const C=C32;
  plinth(r,2,31,28,6);
  cyl(r,14,10,13,21,WH);ball(r,20.5,10,6.5,3,WH,7,10);r(14,14,13,2,A[2]);r(14,14,5,1,A[1]);r(14,26,13,2,A[2]); // melt tank
  r(17,17,6,7,'#1d2f70');r(18,18,4,5,C.c3);r(18,20,4,3,C.c2);r(18,20,4,1,C.c1);r(20,8,1,2,ST[1]);r(20,7,1,1,A[0]);
  const blk=(x,y,s)=>{r(x,y,s,2,ICE[0]);r(x,y+2,s,s-2,ICE[2]);r(x+s-2,y+2,2,s-2,ICE[3]);r(x,y+2,1,s-2,ICE[1])};
  blk(5,11,6);blk(2,17,8);blk(8,22,6);r(11,20,3,1,ST[2]);                                           // ice blocks
 },[[18,18,4,5],[20,7,1,1]]),
 // ---- tier 4 ----
 terra:spr32(46,'terra',(r,A)=>{const C=C32;
  cyl(r,13,22,6,9,WH);r(4,10,2,8,A[2]);r(26,10,2,8,A[3]);r(4,18,24,2,A[2]);r(4,18,9,1,A[1]);r(24,18,4,2,A[3]); // stand, cradle
  ball(r,16,13,10,10,['#bfe0ff','#6fb0ff','#3f8cff','#2f6fd6','#1d4a9e'],3,23);                      // the world it makes
  const LAND=['#c6f79a','#7cdc62','#43b250','#2b8a3e','#1c6a2c'];ball(r,11,9,4,3,LAND);ball(r,19,14,4,3,LAND);ball(r,13,18,2,2,LAND);
  r(14,6,3,1,C.w0);r(20,9,2,1,C.w0);r(9,14,2,1,C.w0);
  const wy=box(r,A,2,30,28,4,7);win(r,5,wy+2,4,2);win(r,11,wy+2,4,2);door(r,A,19,wy+1,5,6);
  band(r,A,2,42,28);
 },[[5,38,4,2],[11,38,4,2]]),
 spire:spr32(64,'spire',(r,A)=>{const C=C32;
  box(r,A,9,10,14,3,36);cyl(r,12,4,8,6,WH);r(15,1,2,3,ST[1]);r(15,1,1,1,A[0]);                       // tower, top
  for(let y=17;y<46;y+=3)for(const x of[11,14,17]){r(x,y,2,1,(x+y)%2?C.c2:C.y2)}
  for(const y of[24,36])r(9,y,14,1,A[2]);r(7,30,18,2,A[1]);r(7,31,18,1,A[3]);                        // bands, balcony
  const wy=box(r,A,3,46,26,4,8);win(r,6,wy+2,4,2);win(r,12,wy+2,4,2);door(r,A,19,wy+2,4,6);
  band(r,A,3,60,26);
 },(()=>{const L=[];for(let y=17;y<46;y+=3)for(const x of[11,14,17])L.push([x,y,2,1]);return L})()),
 gex:spr32(48,'gex',(r,A)=>{const C=C32;
  r(15,20,2,5,ST[2]);ball(r,16,12,8,8,GOLD);r(15,7,2,11,GOLD[4]);r(14,8,1,1,GOLD[4]);r(17,16,1,1,GOLD[4]);r(15,7,1,11,GOLD[3]); // coin
  const wy=box(r,A,2,24,28,5,13);
  for(const x of[4,10,16,22])cyl(r,x,wy,3,12,WH);
  for(const x of[7,13,19]){r(x,wy,3,12,'#45506c');winY(r,x,wy+2,3,4)}
  r(25,wy,5,12,C.w3);r(28,wy,2,12,C.w4);
  band(r,A,2,44,28);
 },[[7,33,3,4],[13,33,3,4],[19,33,3,4]],(r,i,t)=>{if(Math.floor(t*2+i)%4===0)r(12,8,2,2,'#ffffff')}),
 qins:spr32(48,'qins',(r,A,x)=>{const C=C32;
  const ring=(back)=>{for(let y=9;y<=17;y++)for(let x=3;x<=29;x++){const nx=(x+.5-16)/13,ny=(y+.5-13)/3.5,d=Math.sqrt(nx*nx+ny*ny);if(Math.abs(d-1)<.16&&(back?y<13:y>=13))r(x,y,1,1,back?ST[2]:(x<16?WH[1]:WH[3]))}};
  ring(true);cyl(r,6,14,3,12,WH);cyl(r,23,14,3,12,WH);
  ball(r,16,10,6,6,AR('qins'));r(14,8,2,2,C.w0);                                                     // orb
  ring(false);
  const wy=box(r,A,2,26,28,5,10);win(r,5,wy+2,4,3);win(r,11,wy+2,4,3);door(r,A,19,wy+3,5,7);
  band(r,A,2,43,28);
 },[[5,35,4,3],[11,35,4,3]],pulseFx(()=>SPR.qins),[12,6,8,8]),
 quant:spr32(44,'quant',(r,A)=>{const C=C32;
  cyl(r,3,30,26,9,WH);ball(r,16,30,13,4,WH);r(3,35,26,2,A[2]);r(3,35,10,1,A[1]);r(24,35,5,2,A[3]);   // dais
  cyl(r,4,16,3,15,WH);cyl(r,25,16,3,15,WH);r(4,16,3,1,A[0]);r(25,16,3,1,A[0]);                       // prongs
  for(let y=4;y<=22;y++){const h=y<=13?(y-4):(22-y),w=Math.max(1,Math.round(h*.65));r(16-w,y,w,1,A[1]);r(16,y,w,1,A[3]);r(16,y,1,1,A[0])} // floating crystal
  r(14,7,1,3,C.w0);
  for(let x=4;x<=28;x++){const nx=(x+.5-16)/12.5,y=Math.round(13+3*Math.sqrt(Math.max(0,1-nx*nx)));r(x,y,1,1,C.c1)} // orbit
 },[[4,16,3,1],[25,16,3,1]],pulseFx(()=>SPR.quant),[13,8,6,10]),
 magx:spr32(40,'magx',(r,A)=>{const C=C32;
  ball(r,16,33,14,5,['#5a4a52','#3e3238','#2a2228','#1b1418','#120c10'],28,38);glow(r,16,33,10,3,LAVA); // vent rim, lava
  line(r,5,31,12,9,ST[1],2);line(r,26,31,19,9,ST[3],2);                                              // tripod
  cyl(r,14,14,4,17,ST);r(14,28,4,2,A[2]);
  const wy=box(r,A,9,3,14,3,5);winY(r,12,wy+1,4,2);r(19,wy+1,2,2,A[1]);
 },[[12,32,8,2],[12,9,4,2]],(r,i,t)=>{const a=.5+.5*Math.sin(t*5+i);r(10,32,12,2,`rgba(255,240,154,${(a*.8).toFixed(2)})`)}),
 he3:spr32(40,'he3',(r,A)=>{const C=C32;
  plinth(r,2,32,28,6);
  r(5,27,2,6,ST[2]);r(15,27,2,6,ST[3]);ball(r,11,21,8,8,WH);ball(r,11,21,8,8,AR('he3'),21,22);         // sphere tank, band
  cyl(r,21,6,6,27,WH);ball(r,24,6,3,2,WH);r(21,12,6,1,A[2]);r(21,24,6,1,A[2]);                         // siphon tower
  r(22,15,4,5,'#3a2a10');r(23,16,2,3,A[1]);r(23,16,1,1,A[0]);r(18,24,4,2,ST[1]);r(24,2,1,3,ST[1]);r(24,2,1,1,A[0]);
 },[[23,16,2,3],[24,2,1,1]]),
 // ---- tier 5 ----
 ring:spr32(52,'ring',(r,A,x)=>{const C=C32,cx=16,cy=20;
  const torus=front=>{for(let y=9;y<=31;y++)for(let x=2;x<=30;x++){const ox=(x+.5-cx)/14,oy=(y+.5-cy)/10,o=ox*ox+oy*oy,ix=(x+.5-cx)/8.5,iy=(y+.5-cy)/5.5,n=ix*ix+iy*iy;
   if(o>1||n<1||(front?y<cy:y>=cy))continue;const t=Math.sqrt(o);
   r(x,y,1,1,t>.86&&t<.93?A[2]:WH[band5(-.5*ox-.6*oy+.62*Math.sqrt(1-o)+(n<1.25&&y<cy?-.5:0))])}};
  torus(false);
  cyl(r,14,cy-2,4,26,ST);plinth(r,4,44,24,6);r(10,45,12,1,A[1]);                                    // pylon, base
  torus(true);
  for(let k=0;k<9;k++){const an=Math.PI*(.12+k*.095),x=Math.round(cx-Math.cos(an)*11),y=Math.round(cy+Math.sin(an)*7);r(x,y,1,1,k%2?C.y1:C.c1)} // lit windows
 },[[6,25,1,1],[16,27,1,1],[26,25,1,1]]),
 anti:spr32(44,'anti',(r,A)=>{const C=C32;
  cyl(r,4,16,4,9,ST);cyl(r,24,16,4,9,ST);r(5,16,2,1,A[0]);r(25,16,2,1,A[0]);                        // coils
  cyl(r,9,6,14,18,['#e8d8ff','#c8b0f0','#9a80d0','#6a52a0','#45306e']);ball(r,16,15,4,4,AR('anti'));r(15,14,2,2,C.w0); // containment, core
  for(const y of[6,14,23])r(9,y,14,1,A[2]);ball(r,16,6,7,2,WH,4,6);
  const wy=box(r,A,2,24,28,5,9);win(r,5,wy+2,4,3);win(r,11,wy+2,4,3);door(r,A,19,wy+2,5,7);stripes(r,4,wy+6,2,4);
  band(r,A,2,40,28);
 },[[5,33,4,3],[11,33,4,3],[5,16,2,1],[25,16,2,1]],pulseFx(()=>SPR.anti),[13,12,6,6]),
 biox:spr32(34,'biox',(r,A)=>{const C=C32;
  cyl(r,14,9,4,10,WH);ball(r,16,8,7,5,AR('biox'),3,9);r(12,5,2,1,C.w0);                              // spore tower
  const wy=box(r,A,2,18,28,4,6);
  const SP=['#eaffd0','#c9ffd6','#7cff9e','#3fc46a','#1f7a3a'];for(const x of[5,10,22,27])ball(r,x,17,2,2,SP);
  for(const x of[5,10,22,27])r(x,19,1,2,'#2f6129');
  win(r,4,wy+1,4,2);win(r,10,wy+1,4,2);door(r,A,19,wy,5,6);
  band(r,A,2,30,28);
 },[[4,16,3,3],[9,16,3,3],[21,16,3,3],[26,16,3,3]]),
 dyson:spr32(52,'dyson',(r,A)=>{const C=C32,cx=16,cy=17;
  const ringH=front=>{for(let y=cy-6;y<=cy+6;y++)for(let x=1;x<=30;x++){const nx=(x+.5-cx)/14.5,ny=(y+.5-cy)/5.5,d=Math.sqrt(nx*nx+ny*ny);if(Math.abs(d-1)<.15&&(front?y>=cy:y<cy))r(x,y,1,1,(x>8&&x<12)||(x>20&&x<24)?A[2]:front?(x<cx?WH[1]:WH[3]):ST[2])}};
  ringH(false);glow(r,cx,cy,8,8,['#ffffff','#fff3a6','#ffd447','#ff9f43']);ringH(true);
  line(r,6,30,9,20,ST[1],2);line(r,25,30,22,20,ST[3],2);                                             // arms
  const wy=box(r,A,2,38,28,4,5);win(r,5,wy+1,4,2);win(r,11,wy+1,4,2);door(r,A,19,wy,5,5);
  band(r,A,2,48,28);
 },[[5,45,4,2],[11,45,4,2]],(r,i,t)=>{for(let k=0;k<8;k++){const an=t*1.2+k*Math.PI/4;r(Math.round(15.5+Math.cos(an)*13),Math.round(16.5+Math.sin(an)*5),2,1,'#ffb347')}}),
 // ---- tier 6 ----
 gate:spr32(56,'gate',(r,A)=>{const C=C32,cx=16,cy=23;
  for(let y=3;y<=43;y++)for(let x=2;x<=30;x++){const ox=(x+.5-cx)/14,oy=(y+.5-cy)/20,o=ox*ox+oy*oy;if(o>1)continue;
   const ix=(x+.5-cx)/9,iy=(y+.5-cy)/14.5;if(ix*ix+iy*iy<1)continue;r(x,y,1,1,WH[band5(-.5*ox-.6*oy+.62*Math.sqrt(1-o))])} // ring
  glow(r,cx,cy,9,14.5,['#ffffff','#e0ccff','#b48cff','#7a4fe0']);                                     // portal
  for(const [x,y] of[[14,3],[2,21],[27,21],[14,40]])r(x,y,4,3,A[2]);r(14,3,4,1,A[1]);r(2,21,4,1,A[1]);
  r(6,9,2,2,C.c1);r(25,9,2,2,C.c1);r(6,35,2,2,C.y2);r(25,35,2,2,C.y2);
  const wy=box(r,A,1,42,30,4,4);stripes(r,4,wy+1,6,4);band(r,A,1,52,30);
 },[[6,9,2,2],[25,9,2,2],[6,35,2,2],[25,35,2,2]],(r,i,t)=>{for(let k=0;k<3;k++){const an=t*3+k*2.1;r(Math.round(15+Math.cos(an)*5),Math.round(22+Math.sin(an)*9),2,2,'#ffffff')}})
};

// ================= TERRAIN (4 variants per planet, 32 px) =================
// Calm ground so buildings read: a base tone, small 2-px speckle clusters, and per variant a crater, rocks or cracks,
// all lit from the top-left. Features stay 2 px off the edges so tiles join without seams.
function groundRamp(pd){return[mixHex(pd.t.a,'#ffffff',.3),pd.t.sp[0],pd.t.a,pd.t.sp[1],pd.t.cliff[0]]}
const TILES=PLANETS.map((pd,pi)=>[0,1,2,3].map(v=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),R=rng(pi*100+v+1);
 const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},G=groundRamp(pd);
 r(0,0,32,32,pd.t.a);
 const lt=mixHex(pd.t.a,'#ffffff',.1),dk=mixHex(pd.t.a,'#000000',.14);                               // speckle: soft shades of the ground
 for(let k=0;k<26;k++){const a=Math.floor(R()*30),b=Math.floor(R()*30),s=R();r(a,b,s<.5?2:1,1,s<.45?lt:s<.9?dk:pd.t.b)}
 for(let k=0;k<4;k++){const a=2+Math.floor(R()*26),b=2+Math.floor(R()*26);r(a,b,2,1,G[1]);r(a,b+1,2,1,G[3])}                 // pebbles
 if(v===1){const cx=10+Math.floor(R()*12),cy=10+Math.floor(R()*12),rx=5+Math.floor(R()*3),ry=3+Math.floor(R()*2);             // crater
  for(let y=cy-ry-1;y<=cy+ry+1;y++)for(let xx=cx-rx-1;xx<=cx+rx+1;xx++){const nx=(xx+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;
   if(d<=1)r(xx,y,1,1,(-.6*nx-.8*ny)>.35?G[4]:(-.6*nx-.8*ny)<-.45?G[1]:G[3]);else if(d<1.5&&(-.6*nx-.8*ny)>.2)r(xx,y,1,1,G[1])}}
 if(v===2)for(let k=0;k<2;k++){const cx=6+Math.floor(R()*20),cy=6+Math.floor(R()*20),s=2+Math.floor(R()*2);                  // rocks
  ball(r,cx+1,cy+1,s,s*.75,[G[4],G[4],G[4],G[4],G[4]]);ball(r,cx,cy,s,s*.75,G)}
 if(v===3){let a=4+Math.floor(R()*10),b=6+Math.floor(R()*16);for(let k=0;k<9;k++){r(a,b,2,1,G[4]);r(a,b+1,2,1,G[1]);a+=2;b+=R()<.5?1:-1;if(a>27)break}} // crack
 return c}));

// ================= DECORATIONS, VENTS, DEPOSITS (drawn on the map in world px) =================
// r(x, y, w, h, colour) offsets from the tile's top-left
function decor(pi,x0,y0,v){const r=(a,b,w,h,c)=>R_(x0+a,y0+b,w,h,c),t=PLANETS[pi].t,G=groundRamp(PLANETS[pi]),k=Math.floor(v*1000)%4?2:0,   // big feature on 1 in 4
 rock=(cx,cy,rx,ry,R)=>{ball(r,cx,cy+1,rx+1,ry+1,[t.cliff[1],t.cliff[1],t.cliff[1],t.cliff[1],t.cliff[1]]);ball(r,cx,cy,rx,ry,R)},
 shadow=(cx,cy,w)=>r(cx-(w>>1)+1,cy,w,2,'rgba(0,0,0,.22)');
 if(pi===0){if(k<2){shadow(16,20,14);rock(15,16,6,4,G);r(12,14,2,1,mixHex(G[0],'#ffffff',.4))}else{shadow(14,22,10);rock(12,19,3,2,G);rock(20,21,2,2,G);r(18,15,2,1,G[1])}}
 else if(pi===1){const M=['#d8875a','#b25a36','#9a4a2c','#7a3622','#5e2a1a'];
  if(k<2){shadow(16,24,14);for(let y=7;y<25;y++){const w=Math.round(3+(y-7)*.6);r(16-(w>>1)-1,y,w+2,1,'#4a1f12')}               // rock spire
   for(let y=8;y<24;y++){const w=Math.round(1+(y-7)*.6),x0=16-(w>>1),t3=Math.max(1,Math.round(w/3));r(x0,y,w,1,M[2]);r(x0,y,t3,1,M[1]);r(x0+w-t3,y,t3,1,M[3])}
   r(15,8,1,2,M[0]);r(12,17,3,1,M[3]);r(17,13,2,1,M[3])}
  else{shadow(14,22,10);rock(12,19,3,2,M);rock(21,20,2,2,M);r(8,24,2,1,M[1])}}
 else if(pi===2){if(k<2){shadow(16,24,14);for(const [x,h,w] of[[10,10,4],[16,15,5],[22,8,4]]){for(let j=0;j<h;j++){const ww=Math.min(w,1+Math.floor(j/1.5)),x0=x-(ww>>1);r(x0-1,23-h+j,ww+2,1,'#2e5670');if(j>0){r(x0,23-h+j,ww,1,ICE[2]);r(x0,23-h+j,Math.max(1,ww>>1),1,ICE[0]);r(x0+ww-1,23-h+j,1,1,ICE[3])}}r(x-(w>>1)-1,23,w+2,1,'#2e5670')}}
  else{r(6,14,12,1,'#7fa9c2');r(17,15,8,1,'#7fa9c2');r(6,15,12,1,ICE[1]);r(10,13,1,1,ICE[0])}}
 else if(pi===3){const S=['#fff8b0','#ffe36a','#d9c24a','#a8922a','#6a5a1a'];
  if(k<2){shadow(16,22,14);rock(16,19,6,3,S);r(14,17,2,1,'#ffffff')}else{shadow(14,21,10);rock(14,18,4,3,['#6a5a62','#4a3e46','#3e3238','#2a2228','#1b1418']);r(12,16,3,1,S[1])}}
 else if(pi===4){if(k<2){for(let y=15;y<=21;y++)for(let x=7;x<=25;x++){const nx=(x+.5-16)/9,ny=(y+.5-18)/3.2;if(nx*nx+ny*ny<=1)r(x,y,1,1,'#433318')}r(10,16,6,1,'#7a5a2a');r(12,17,3,1,'#c9a46a')}
  else{shadow(15,22,12);rock(15,18,5,3,['#c09a5a','#a07c3e','#8a6a34','#6b5226','#433318'])}}
 else if(pi===6){const M=['#8a837d','#6c6661','#57524e','#433f3b','#2a2623'];
  if(k<2){shadow(16,23,14);rock(16,19,6,4,M);r(14,16,2,2,'#c9a6ff');r(15,16,1,1,'#ffffff');r(19,18,1,1,'#b48cff')}else{shadow(14,21,10);rock(13,18,3,2,M);rock(21,20,2,2,M);r(20,18,1,1,'#c9a6ff')}}
 else if(pi===7){const W=['#fff8e6','#fff0c8','#f2dca0','#dcc07a','#b8954e'];if(k<2){ball(r,12,18,6,3,W);ball(r,19,16,7,4,W);ball(r,15,20,8,3,W)}else{ball(r,16,18,6,2,W)}}
 else{if(k<2){for(const [x,y,c] of[[8,20,'#ff9cec'],[14,16,'#ffd447'],[21,21,'#ffffff'],[25,15,'#ff9cec']]){r(x,y+1,1,4,'#2f6129');r(x-1,y,3,1,c);r(x,y-1,1,1,c);r(x,y,1,1,'#fff3a6')}
   r(10,24,2,2,'#5aa54f');r(18,25,3,1,'#5aa54f')}
  else{shadow(16,23,14);ball(r,16,19,7,4,[t.cliff[1],t.cliff[1],t.cliff[1],t.cliff[1],t.cliff[1]]);ball(r,16,18,6,4,LEAF);r(13,16,1,1,'#ff6f86');r(18,17,1,1,'#ffd447')}}}
function drawVent(x0,y0,i){const r=(a,b,w,h,c)=>R_(x0+a,y0+b,w,h,c);
 ball(r,16,18,11,6,['#5a4a52','#3e3238','#2a2228','#1b1418','#120c10']);r(9,16,14,5,'#120c10');
 const a=.6+.4*Math.sin(wt*3+i);wx.globalAlpha=a;glow(r,16,19,6,2.5,LAVA);wx.globalAlpha=1}
// a crystal deposit (mining arrives in 3.5): a cluster of cyan and violet crystals
const DEPO=spr32(32,null,r=>{
 r(5,25,22,3,'rgba(0,0,0,.25)');
 const xtal=(x,y,w,h,R)=>{for(let j=0;j<h;j++){const ww=j<w?j+1:w;r(x+((w-ww)>>1),y+j,ww,1,R[2])}r(x+(w>>1),y+1,1,h-2,R[0]);r(x,y+Math.min(w,h)-1,1,h-w,R[1]);r(x+w-1,y+Math.min(w,h),1,h-w-1,R[3])};
 const CY=['#e8fdff','#bff6ff','#7fe9ff','#3fb8d8','#1f6a8a'],VI=['#f0e0ff','#e0ccff','#b48cff','#7a4fe0','#4a2aa0'];
 xtal(9,9,5,17,CY);xtal(16,13,5,13,VI);xtal(5,17,4,9,CY);xtal(21,18,4,8,CY);r(12,11,1,3,'#ffffff');
});

// ================= COLONISTS, ROVERS, DRONES, ROCKETS (world px, drawn every frame) =================
// draw r(dx, dy, w, h) around the feet point (x, y); dir = 1 facing right, -1 left
function walkerR(x,y,dir){return(a,b,w,h,c)=>R_(dir>0?x+a:x-a-w+1,y+b,w,h,c)}
function drawWalker(w){const x=Math.round(w.x),y=Math.round(w.y),d=w.fx?-1:1,r=walkerR(x,y,d),O=C32.o;
 if(w.k==='w'){const mv=w.wait<=0,st=Math.floor(w.ph)%2,dk=mixHex(w.c,O,.35);
  R_(x-3,y,7,1,'rgba(0,0,0,.28)');
  r(-3,-11,7,9,O);r(-2,-12,5,1,O);r(-3,-2,3,2,O);r(1,-2,3,2,O);                                      // outline
  r(-2,-11,5,4,C32.w1);r(-2,-11,2,1,C32.w0);r(2,-10,1,3,C32.w3);r(0,-9,2,2,C32.c2);r(1,-9,1,1,C32.c0); // helmet, visor
  r(-2,-7,5,4,w.c);r(2,-7,1,4,dk);r(-3,-7,1,3,C32.w3);r(-2,-5,5,1,dk);                              // suit, backpack
  r(-2,-3,2,2+(mv&&st?-1:0),'#3d3f5c');r(1,-3,2,2+(mv&&!st?-1:0),'#2a2c44');                           // legs
  if(S._short&&Math.floor(wt*2+w.ph)%2)r(3,-13,1,2,'#7dd3fc')}                                         // tired: a sweat drop
 else if(w.k==='r'){R_(x-7,y,14,1,'rgba(0,0,0,.28)');
  r(-7,-9,14,8,O);r(-6,-8,12,2,C32.w1);r(-6,-8,5,1,C32.w0);r(-6,-6,12,3,C32.w2);r(3,-6,3,3,C32.w3);   // body
  r(-6,-5,12,1,ACC.cargo[1]);r(2,-8,3,2,C32.c2);r(3,-8,1,1,C32.c0);r(-5,-11,1,3,ST[1]);r(-5,-11,1,1,Math.floor(wt*3)%2?C32.y2:'#8a6200'); // stripe, cockpit, antenna
  for(const a of[-6,-1,3]){r(a,-3,3,3,'#1b2038');r(a+1,-2,1,1,ST[1])}}                               // wheels
 else{const yy=y-22+Math.round(Math.sin(wt*3+w.ph)),b=Math.floor(wt*12)%2;R_(x-3,y,7,1,'rgba(0,0,0,.2)');
  R_(x-4,yy-2,9,5,O);R_(x-7,yy-3,5,2,O);R_(x+3,yy-3,5,2,O);
  R_(x-3,yy-1,7,3,C32.w2);R_(x-3,yy-1,7,1,C32.w0);R_(x+2,yy,1,2,C32.w3);R_(x-1,yy,3,1,C32.c2);     // body, eye
  R_(x-6,yy-2,3,1,b?ST[1]:C32.w1);R_(x+4,yy-2,3,1,b?C32.w1:ST[1]);                                   // rotors
  if(Math.floor(wt*2)%2)R_(x,yy+2,1,1,'#ff5a5f')}}
function drawRocket(rk){const k=rk.t/rk.dur;if(k>1)return;const x=Math.round(rk.x),y=Math.round(rk.land?rk.y-(1-k)*(1-k)*80*U:rk.y-k*k*70*U),O=C32.o;
 wx.globalAlpha=rk.land?(k<.2?k*5:1):(k>.75?(1-k)*4:1);const fl=Math.floor(wt*20)%2;
 if(rk.big){const A=ACC.port;R_(x-4,y-22,9,22,O);R_(x-2,y-25,5,3,O);R_(x-7,y-7,15,6,O);
  R_(x-3,y-21,7,20,C32.w2);R_(x-3,y-21,2,20,C32.w1);R_(x+2,y-21,2,20,C32.w3);R_(x-1,y-24,3,3,A[0]);R_(x-1,y-16,3,3,C32.c2);R_(x-1,y-16,1,1,C32.c0);
  R_(x-3,y-12,7,2,A[1]);R_(x-6,y-6,3,4,A[1]);R_(x+4,y-6,3,4,A[2]);
  R_(x-2,y,5,2+fl+(rk.land?Math.round((1-k)*6):4),'#ffb347');R_(x-1,y,3,1+fl+(rk.land?Math.round((1-k)*4):3),'#fff3a6')}
 else{const A=ACC.cargo;R_(x-3,y-12,7,12,O);R_(x-2,y-14,5,2,O);R_(x-5,y-4,11,4,O);
  R_(x-2,y-11,5,10,C32.w2);R_(x-2,y-11,2,10,C32.w1);R_(x+1,y-11,1,10,C32.w3);R_(x-1,y-13,3,2,A[1]);R_(x-1,y-8,2,2,C32.c2);
  R_(x-4,y-3,2,3,A[1]);R_(x+3,y-3,2,3,A[2]);R_(x-1,y,3,2+fl,'#ffb347');R_(x,y,1,1+fl,'#fff3a6')}
 wx.globalAlpha=1}
// Storage capacity by level (1-3)
const STCAP=[0,100,200,400];
// a small amber hazard mark over a building that can't work (world px; x, y = the mark's bottom centre)
function drawIdleMark(x,y){const a=.55+.45*Math.sin(wt*4);wx.globalAlpha=a;
 R_(x-4,y,9,1,C32.o);R_(x-4,y-1,9,1,C32.o);R_(x-3,y-3,7,2,C32.o);R_(x-2,y-5,5,2,C32.o);R_(x-1,y-7,3,2,C32.o);
 R_(x-3,y-1,7,1,'#F59E0B');R_(x-2,y-3,5,2,'#F59E0B');R_(x-1,y-5,3,2,'#fbbf24');R_(x,y-6,1,1,'#fbbf24');R_(x,y-4,1,2,'#1a0f05');R_(x,y-1,1,1,'#1a0f05');wx.globalAlpha=1}
