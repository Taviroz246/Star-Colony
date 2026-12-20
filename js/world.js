// ================= STAR COLONY 3.5 Stage 6b part 1: the open map =================
// Every planet sits in a 40x40 world (MW = 40). The colony's paid map (Expand, up to 20x20) is the centre; around it
// the rest of the world lies under mist (thick cloud on Venus). Four rings reach out to 40x40; the astronaut (part 2)
// may walk into a ring once a stage allows it, and the mist clears where it walks (p.fog). You build only where it is open.
// Model: until a planet is first explored its grid is its paid map, as before (p.size, local tiles from the top-left).
// openWorld(pi) grows the grid once to the whole 40x40 world (expandEven, buildings keep their place) and keeps the
// paid map size as p.core; from then on Expand grows p.core, and a tile is open if it is in the core, or cleared in an
// unlocked ring. "Absolute" tiles (ax, ay) count from the world's top-left: local + mapOff(p.size).
// Save: p.fog (cleared tiles, a 1600-bit base64 string), p.core (paid map size once opened). Both optional.
// The move from the 20-wide grid (SAVE_V 3, js/engine.js) keeps a copy of the old save: Menu -> Map backup.

const CORE=MW0;                                                                 // the paid map grows to 20x20
const RINGS=[{size:26,st:2},{size:32,st:4},{size:36,st:5},{size:40,st:6}];      // Settlement (was Star City; Boss, 17 Dec 2026: new deposits sooner), Metropolis, Interplanetary, Galactic Hub
const absXY=(pi,x,y)=>{const o=mapOff(S.pl[pi].size);return[x+o,y+o]};
// the smallest centred square (size) that holds an absolute tile, and the ring it is in (0 = inside the 20x20 core)
const sqOf=(ax,ay)=>2*Math.max(ax<MW/2?MW/2-ax:ax-MW/2+1,ay<MW/2?MW/2-ay:ay-MW/2+1);
const ringOf=(ax,ay)=>{const s=sqOf(ax,ay);if(s<=CORE)return 0;const r=RINGS.findIndex(R=>s<=R.size);return r<0?-1:r+1};
const ringOpen=r=>r===0||(r>0&&S.stage>=RINGS[r-1].st);
const ringsOpen=()=>RINGS.filter(R=>S.stage>=R.st).length;

// ---------- cleared mist: one bit per world tile ----------
const FOGC={};
function fogA(pi){const p=S.pl[pi],s=p.fog||'',c=FOGC[pi];if(c&&c.s===s&&c.p===p)return c.a;const a=new Uint8Array(MW*MW);
 if(s){const b=atob(s);for(let k=0;k<a.length;k++)a[k]=(b.charCodeAt(k>>3)>>(k&7))&1}FOGC[pi]={s,p,a};return a}
function fogSave(pi,a){let b='';for(let k=0;k<a.length;k+=8){let v=0;for(let j=0;j<8;j++)v|=a[k+j]<<j;b+=String.fromCharCode(v)}const s=btoa(b);S.pl[pi].fog=s;FOGC[pi]={s,p:S.pl[pi],a}}
const fogged=(pi,ax,ay)=>ax<0||ay<0||ax>=MW||ay>=MW||!fogA(pi)[ay*MW+ax];
// clears the mist in a radius around an absolute tile, in rings the stage allows; returns how many tiles were cleared
function clearMist(pi,ax,ay,r=2){const a=fogA(pi).slice();let n=0;
 for(let y=ay-r;y<=ay+r;y++)for(let x=ax-r;x<=ax+r;x++){if(x<0||y<0||x>=MW||y>=MW||(x-ax)**2+(y-ay)**2>r*r+r)continue;const k=y*MW+x;if(a[k]||!ringOpen(ringOf(x,y)))continue;a[k]=1;n++}
 if(n){fogSave(pi,a);const o=mapOff(S.pl[pi].size),L=fogDirty[pi]||(fogDirty[pi]=[]);for(let y=ay-r-1;y<=ay+r+1;y++)for(let x=ax-r-1;x<=ax+r+1;x++)L.push([x-o,y-o])}return n}

// ---------- opening a planet's whole world ----------
function openWorld(pi){const p=S.pl[pi];if(p.core!==undefined)return false;const c=p.size;expandEven(pi,MW);p.core=c;if(pi===S.cur){view.ready=false;if(typeof wKey!=='undefined')wKey=''}return true}
// a tile you may build on (local tile number on that planet)
function isOpen(pi,i){const p=S.pl[pi];if(p.core===undefined)return true;const[x,y]=tileXY(i),[ax,ay]=absXY(pi,x,y);
 if(sqOf(ax,ay)<=p.core)return true;const r=ringOf(ax,ay);if(r<=0)return false;return ringOpen(r)&&!fogged(pi,ax,ay)}
// why a closed tile can't be built on: 'expand' (inside the 20x20 core, not bought yet), 'ring' (its ring opens at a later stage), 'mist' (not explored yet)
function shutKind(pi,i){if(isOpen(pi,i))return'';const[x,y]=tileXY(i),[ax,ay]=absXY(pi,x,y),r=ringOf(ax,ay);return r===0?'expand':(r<0||!ringOpen(r))?'ring':'mist'}
function shutWhy(pi,i){const[x,y]=tileXY(i),[ax,ay]=absXY(pi,x,y),r=ringOf(ax,ay);
 if(r===0)return'Expand the map to build here';if(r<0)return'The edge of the world: nothing can be built here';if(!ringOpen(r))return`Reach ${STAGES[RINGS[r-1].st].n} to open this ring`;return'Clear the mist in Explore first'}
// while placing: a faint tint on closed tiles, one colour per reason (amber: Expand, red: a later ring, blue: mist), and on PC the reason under the pointer (Boss, 17 Dec 2026)
const SHUT_TINT={expand:'rgba(251,191,36,.13)',ring:'rgba(248,113,113,.13)',mist:'rgba(125,175,255,.13)'};
const _drawV66=drawV35;drawV35=function(pi){_drawV66(pi);const p=S.pl[pi];if(p.core===undefined||!(sel||moving!==null)||layoutMode)return;const n=p.size;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*MW+x;if(p.grid[i])continue;const k=shutKind(pi,i);if(k)R_(x*TS,TOP+y*TS,TS,TS,SHUT_TINT[k])}};
const shutTip=document.createElement('div');shutTip.id='shutTip';shutTip.style.cssText='position:fixed;z-index:60;pointer-events:none;display:none;padding:4px 8px;border-radius:6px;background:rgba(11,16,27,.92);border:1px solid #475569;color:#e2e8f0;font:600 12px system-ui,sans-serif;white-space:nowrap';document.body.appendChild(shutTip);
wc.addEventListener('pointermove',e=>{let t='';if(e.pointerType==='mouse'&&started&&(sel||moving!==null)&&!layoutMode&&P().core!==undefined){const[qx,qy]=toCv(e.clientX,e.clientY),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s-TOP,tx=Math.floor(X/TS),ty=Math.floor(Y/TS),n=P().size;
  if(tx>=0&&ty>=0&&tx<n&&ty<n){const i=ty*MW+tx;if(!P().grid[i]&&shutKind(S.cur,i))t=shutWhy(S.cur,i)}}
 if(t){shutTip.textContent=t;shutTip.style.left=(e.clientX+14)+'px';shutTip.style.top=(e.clientY+16)+'px';shutTip.style.display='block'}else shutTip.style.display='none'});
wc.addEventListener('pointerleave',()=>{shutTip.style.display='none'});

// ---------- mist on the map ----------
// fog: the ground darkens and soft light wisps drift over it; on Venus, thick yellow cloud
const MISTC={def:{d:[8,12,30],w:[196,208,240]},venus:{d:[70,52,16],w:[240,214,150]}};
// alpha of the mist over an absolute tile (0: clear), or -1 outside the world
function mistAt(pi,ax,ay){if(ax<0||ay<0||ax>=MW||ay>=MW)return-1;const p=S.pl[pi];
 if(p.core!==undefined&&sqOf(ax,ay)<=p.core)return 0;
 const r=ringOf(ax,ay);if(r===0)return p.core===undefined&&sqOf(ax,ay)<=p.size?0:.34;           // the rest of the 20x20 core: Expand opens it
 if(!fogged(pi,ax,ay))return 0;return ringOpen(r)?.6:.84}
function drawMistTile(pi,ax,ay,X,Y,a){const c=MISTC[pi===7?'venus':'def'],v=pi===7;
 wx.fillStyle=`rgba(${c.d.join(',')},${(a*(v?.45:.72)).toFixed(3)})`;wx.fillRect(X,Y,TS,TS);
 const h=h01(pi*131+ay*MW+ax),h2=h01(pi*733+ax*MW+ay),d=Math.round((h2-.5)*10);wx.fillStyle=`rgba(${c.w.join(',')},${(a*(v?.5:.22)).toFixed(3)})`;
 wx.fillRect(X+2+d,Y+5+Math.round(h*6),22,5);wx.fillRect(X+6+d,Y+3+Math.round(h*6),12,9);
 if(h>.35){wx.fillRect(X+12-d,Y+20,18,4);wx.fillRect(X+16-d,Y+18,8,8)}
 if(v){wx.fillStyle=`rgba(${c.w.join(',')},${(a*.25).toFixed(3)})`;wx.fillRect(X,Y+12,TS,8)}
 // the inner edge of the first locked ring: a faint dashed line on the side that faces the colony
 if(a>.8){const r=ringOf(ax,ay);if(r>0&&ringOpen(r-1)){wx.fillStyle='rgba(230,236,255,.4)';
  if(ringOf(ax-1,ay)<r)for(let k=0;k<TS;k+=8)wx.fillRect(X,Y+k,2,4);if(ringOf(ax+1,ay)<r)for(let k=0;k<TS;k+=8)wx.fillRect(X+TS-2,Y+k,2,4);
  if(ringOf(ax,ay-1)<r)for(let k=0;k<TS;k+=8)wx.fillRect(X+k,Y,4,2);if(ringOf(ax,ay+1)<r)for(let k=0;k<TS;k+=8)wx.fillRect(X+k,Y+TS-2,4,2)}}}
// engine.js groundTile: the mist over a tile, or darkness past the world (true: drawn here)
function drawMist(pi,x,y,X,Y){const[ax,ay]=absXY(pi,x,y),a=mistAt(pi,ax,ay);if(a<0){wx.fillStyle='rgba(4,6,20,.66)';wx.fillRect(X,Y,TS,TS);return true}   // past the world: dark
 if(a>0)drawMistTile(pi,ax,ay,X,Y,a);return true}

// ---------- the ground cache: terrain, scenery and mist for the whole world (+8 tiles), drawn once, not every frame ----------
// Rebuilt when the planet, its size, its core, the stage's rings or Venus's Platforms change; cleared mist redraws only
// the tiles that changed (fogDirty, from clearMist). Past it, a flat colour (engine.js drawWorld).
let GC=null;const fogDirty={};
// the decorations of the empty open tiles in one layer (n x n tiles), drawn by drawWorld (js/engine.js) instead of tile by
// tile every frame. Redrawn when buildings, rings, the mist, platforms, found deposits, Io's vents or the planet change.
let DC=null;
function decorLayer(pi,p,n){let sig=0;for(let i=0;i<p.grid.length;i++)if(p.grid[i])sig=(sig*31+i+1)|0;
 const key=[pi,n,p.core,ringsOpen(),platSig(p),p.finds?Object.keys(p.finds).length:0,p.fog||'',pi===3&&trait(3,'calm'),sig].join('|');if(DC&&DC.key===key&&DC.p===p)return DC.c;
 const c=DC&&DC.c.width===n*TS?DC.c:document.createElement('canvas');c.width=n*TS;c.height=n*TS;const cx=c.getContext('2d'),sv=wx;cx.imageSmoothingEnabled=false;cx.setTransform(1,0,0,1,0,-TOP);
 wx=cx;try{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*MW+x;if(p.grid[i]||(p.core!==undefined&&!isOpen(pi,i))||isVent(pi,i)||isDepo(pi,x,y))continue;const v=h01(pi*5003+lk(i));if(v<.2)decor(pi,x*TS,TOP+y*TS,v)}}
 finally{wx=sv}DC={key,p,c};return c}
const platSig=p=>{if(!p.plat)return 0;let n=0,s=0;for(const k in p.plat){n++;s+=+k}return n+':'+s};
function groundCache(pi){const p=S.pl[pi],n=p.size,o=mapOff(n),M=10,x0=-o-M,y0=-o-M,N=MW+2*M,key=[pi,n,p.core,ringsOpen(),platSig(p)].join('|');
 if(GC&&GC.key===key&&GC.p===p){if(GC.fog!==(p.fog||'')){const L=fogDirty[pi];if(L&&L.length)groundDraw(GC,pi,L);else groundDraw(GC,pi,null)}return GC}
 const c=GC&&GC.c.width===N*TS?GC.c:document.createElement('canvas');c.width=N*TS;c.height=N*TS;
 GC={key,p,c,x0,y0,x1:x0+N,y1:y0+N,fog:'',far:farColour(pi)};groundDraw(GC,pi,null);return GC}
// the ground colour, darkened like the far edge of the cache
function farColour(pi){const h=PLANETS[pi].t.a,v=[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),m=v.map((c,k)=>Math.round(c*.34+[4,6,20][k]*.66));return`rgb(${m.join(',')})`}
function groundDraw(g,pi,L){const p=S.pl[pi],cx=g.c.getContext('2d'),sv=wx;cx.imageSmoothingEnabled=false;cx.setTransform(1,0,0,1,-g.x0*TS,-(TOP+g.y0*TS));
 wx=cx;try{if(L){for(const[x,y]of L)if(x>=g.x0&&x<g.x1&&y>=g.y0&&y<g.y1)groundTile(pi,p,p.size,x,y,false)}
  else{cx.clearRect(g.x0*TS,TOP+g.y0*TS,g.c.width,g.c.height);for(let y=g.y0;y<g.y1;y++)for(let x=g.x0;x<g.x1;x++)groundTile(pi,p,p.size,x,y,false)}}
 finally{wx=sv}g.fog=p.fog||'';fogDirty[pi]=[]}

// ---------- placing and moving: only on open tiles ----------
const _tileClick66=tileClick;
tileClick=function(i){const p=P();if(!p.grid[i]&&(sel||moving!==null)&&!isOpen(S.cur,i)){sfx('err');toast(shutWhy(S.cur,i));return}return _tileClick66(i)};
window.__SC.tileClick=tileClick;
const _bigSpaceWhy66=bigSpaceWhy;
bigSpaceWhy=function(t,pi,i){const w=_bigSpaceWhy66(t,pi,i);if(w)return w;const j=bigFoot(t,i).find(j=>!isOpen(pi,j));return j===undefined?'':shutWhy(pi,j)};

// ---------- the view: once a world is open, start on the paid map, zoom out to see it all ----------
const _startScale66=startScale;
startScale=function(){const p=P();if(p.core===undefined)return _startScale66();const n=p.core+4,f=Math.min(G.w/(n*TS),G.h/(TOP+n*TS)),L=zoomSteps();
 let z=L[0];for(const s of L)if(s<=Math.max(1,f*1.3))z=s;return z};   // a little cropping is fine: whole zoom steps stay crisp

// ---------- the backup of the 20-wide save ----------
let noSave=false;                                                               // set while a backup is being restored
const _save66=save;save=function(){if(noSave)return;return _save66()};
window.__saveNow=()=>{if(started)save()};
function mapBackupPage(){const t=localStorage.getItem(MAP_BAK);if(!t){modal(`<h2>${ic('map')} Map backup</h2><p>There is no backup on this device.</p><div class="row2"><button class="btn" data-close>Close</button></div>`);return}
 let j=null;try{j=JSON.parse(t)}catch(e){}const when=j&&j.when?new Date(j.when).toLocaleString():'?';
 modal(`<h2>${ic('map')} Map backup</h2><p style="font-size:13px">When the maps grew to 40×40, a copy of your colony from before was kept here (saved ${when}). If something on your map looks wrong, you can go back to it. Everything since then is lost, so only use it if you need to.</p>
 <div class="row2"><button class="btn" id="bkRestore">Restore the backup</button><button class="btn" id="bkFile">Download it</button></div><div class="row2"><button class="btn" data-close>Close</button></div>`);
 $('bkRestore').onclick=()=>{const b=$('bkRestore');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Tap again: replace my colony';return}mapRestore()};
 $('bkFile').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='star-colony-map-backup.txt';document.body.appendChild(a);a.click();a.remove();toast('Backup downloaded')}}
// puts the backup back as the save and starts again from it (it moves to the 40-wide grid again on load)
function mapRestore(reload=true){const t=localStorage.getItem(MAP_BAK);if(!t)return false;noSave=true;localStorage.setItem(SAVE_KEY,t);localStorage.setItem(SAVE_BAK,t);if(reload)location.reload();return true}
const _menu66=$('bMenu').onclick;
$('bMenu').onclick=()=>{_menu66();if(!localStorage.getItem(MAP_BAK))return;const r=$('mGuide')&&$('mGuide').closest('.row2');if(!r)return;
 r.insertAdjacentHTML('afterend',`<div class="row2"><button class="btn" id="mMapBak">${ic('map')}Map backup</button></div>`);$('mMapBak').onclick=mapBackupPage};

window.__SC.world={RINGS,CORE,sqOf,ringOf,ringOpen,ringsOpen,absXY,fogA,clearMist,fogged,openWorld,isOpen,shutWhy,mistAt,mapRestore,mapBackupPage,get noSave(){return noSave},set noSave(v){noSave=v}};
