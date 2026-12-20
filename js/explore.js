// ================= STAR COLONY 3.5 Stage 6b part 2: exploration mode and the astronaut =================
// Explore (next to Layout; E on PC, Esc leaves): no building, the colony keeps running. The first time on a planet a small
// ship lands at the colony's edge and the astronaut climbs out; that is also when the planet's world grows to 40x40
// (openWorld, js/world.js). Tap/click a tile to walk there (a path around vents, buildings and big structures), or hold
// WASD/arrows. Drag pans, pinch zooms, the camera follows gently. Where the astronaut walks the mist clears (radius 2);
// a locked ring stops it: "Reach X to go further". Venus: it hovers on a jet pack (the clouds don't stop it).
// Each planet keeps its astronaut where it was left (p.astro {x, y}: world tiles). In build mode it sits on a rock,
// its helmet light dims and "zzz" floats up; back in Explore it hops up, the light blinks on and it stretches.

const AST_SPEED=5;                                                             // tiles per second: crossing a ring takes under a second
let exploring=false,AST=null,arrive=null,keysHeld=new Set(),followOn=true,thickT=0;
// AST: the astronaut on the shown planet: {pi, x, y (world tiles, float), path: [[x, y]...], state, t, dir}

// ---------- where it may walk (world tiles) ----------
const locOf=(pi,ax,ay)=>{const o=mapOff(S.pl[pi].size);return[ax-o,ay-o]};
function walkable(pi,ax,ay){if(ax<0||ay<0||ax>=MW||ay>=MW)return false;if(!ringOpen(ringOf(ax,ay)))return false;
 const p=S.pl[pi],[x,y]=locOf(pi,ax,ay);if(x<0||y<0||x>=p.size||y>=p.size)return true;const i=y*MW+x;
 if(p.grid[i]||bigReserved(pi,i)!==null)return false;if(pi!==7&&isVent(pi,i))return false;return true}
// shortest path (8 directions, no corner cutting); to a blocked tile it goes to the nearest free tile next to it
function pathTo(pi,sx,sy,tx,ty){const N=MW,start=sy*N+sx,prev=new Int32Array(N*N).fill(-1),q=[start];prev[start]=start;
 const goal=new Set();if(walkable(pi,tx,ty))goal.add(ty*N+tx);else for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])if(walkable(pi,tx+dx,ty+dy))goal.add((ty+dy)*N+tx+dx);
 if(!goal.size)return null;let end=-1;
 for(let h=0;h<q.length;h++){const c=q[h];if(goal.has(c)){end=c;break}const cx=c%N,cy=(c-cx)/N;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=cx+dx,ny=cy+dy,k=ny*N+nx;if(nx<0||ny<0||nx>=N||ny>=N||prev[k]>=0)continue;
   if(!walkable(pi,nx,ny))continue;if(dx&&dy&&(!walkable(pi,cx+dx,cy)||!walkable(pi,cx,cy+dy)))continue;prev[k]=c;q.push(k)}}
 if(end<0)return null;const L=[];for(let c=end;c!==start;c=prev[c])L.push([c%N,Math.floor(c/N)]);return L.reverse()}

// ---------- the astronaut on this planet ----------
function astFor(pi){const p=S.pl[pi];if(!p.astro)return null;if(!AST||AST.pi!==pi)AST={pi,x:p.astro.x,y:p.astro.y,path:[],state:exploring?'stand':'sit',t:0,dir:1};return AST}
const astTile=()=>[Math.round(AST.x),Math.round(AST.y)];
// the colony's edge: a free tile on the bottom row of the paid map, near the middle
function landSpot(pi){const p=S.pl[pi],o=mapOff(p.size),c=p.core!==undefined?p.core:p.size,b0=(MW-c)/2,b1=b0+c-1,mid=MW/2;let best=null,bd=1e9;
 for(let ay=b1;ay>=b0;ay--)for(let ax=b0;ax<=b1;ax++){if(!walkable(pi,ax,ay)||!walkable(pi,ax,ay-1))continue;const d=Math.abs(ax-mid)+(b1-ay)*3;if(d<bd){bd=d;best=[ax,ay]}}
 return best||[mid,b1]}
function astClear(){const[x,y]=astTile();return clearMist(AST.pi,x,y,2)}

// ---------- entering and leaving Explore ----------
function enterExplore(){if(exploring)return;const p=P();if(!p.col){showColonize(S.cur);return}
 if(typeof exitLayout==='function')exitLayout(true);sel=null;moving=null;if(beamMode)beamCancel();closeModal();
 exploring=true;document.body.classList.add('exploring');keysHeld.clear();followOn=true;
 if(p.core===undefined||!p.astro){openWorld(S.cur);renderAll();startArrival(S.cur)}
 else{astFor(S.cur);AST.state='wake';AST.t=0;astFix()}
 renderBuild();renderBottom();sfx('click')}
function exitExplore(quiet){if(!exploring)return;exploring=false;document.body.classList.remove('exploring');keysHeld.clear();
 if(AST){AST.path=[];AST.state='sit';AST.t=0;S.pl[AST.pi].astro={x:Math.round(AST.x),y:Math.round(AST.y)}}
 arrive=null;renderBuild();renderBottom();if(!quiet)toast('Back to building');save()}
// a building was put where it stood: step to the nearest free tile
function astFix(){const[x,y]=astTile();if(walkable(AST.pi,x,y))return;for(let r=1;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(walkable(AST.pi,x+dx,y+dy)){AST.x=x+dx;AST.y=y+dy;return}}
// the first time on a planet: a ship comes down at the colony's edge, the astronaut climbs out, the ship leaves
function startArrival(pi){const[ax,ay]=landSpot(pi);arrive={pi,ax,ay,t:0};S.pl[pi].astro={x:ax,y:ay};AST=null;astFor(pi);AST.state='hidden';S.exp=1;
 const[lx,ly]=locOf(pi,ax,ay);view.cx=lx*TS+TS/2;view.cy=TOP+ly*TS;clampView();sfx('launch')}
const ARR_T=3.6;

// ---------- walking ----------
function walkTo(ax,ay){if(!AST||arrive||!exploring)return false;const pi=AST.pi;
 if(ax<0||ay<0||ax>=MW||ay>=MW){thick('The edge of this world');return false}
 const r=ringOf(ax,ay);if(r>0&&!ringOpen(r)){thick(`The mist is too thick here. Reach ${STAGES[RINGS[r-1].st].n} to go further.`);return false}
 const[sx,sy]=astTile(),L=pathTo(pi,sx,sy,ax,ay);if(!L){sfx('err');toast('No way through to there');return false}
 AST.path=L;AST.state='walk';followOn=true;return true}
function thick(msg){S._thick=1;const now=performance.now();if(now-thickT>1800){thickT=now;sfx('err');toast(msg)}}
function astStep(dt){if(!AST)return;const pi=AST.pi;
 if(!AST.path.length&&exploring&&keysHeld.size){const d=heldDir();if(d){const[x,y]=astTile(),nx=x+d[0],ny=y+d[1],r=ringOf(nx,ny);
   if(r>0&&!ringOpen(r))thick(`The mist is too thick here. Reach ${STAGES[RINGS[r-1].st].n} to go further.`);
   else if(walkable(pi,nx,ny)&&!(d[0]&&d[1]&&(!walkable(pi,x+d[0],y)||!walkable(pi,x,y+d[1])))){AST.path=[[nx,ny]];AST.state='walk';followOn=true}}}
 if(!AST.path.length){if(AST.state==='walk')AST.state='stand';return}
 let left=AST_SPEED*dt;while(left>0&&AST.path.length){const[tx,ty]=AST.path[0],dx=tx-AST.x,dy=ty-AST.y,d=Math.hypot(dx,dy);if(dx)AST.dir=dx>0?1:-1;
  if(d<=left){AST.x=tx;AST.y=ty;left-=d;AST.path.shift();astClear()}else{AST.x+=dx/d*left;AST.y+=dy/d*left;left=0}}
 S.pl[pi].astro={x:Math.round(AST.x),y:Math.round(AST.y)}}
const KD={ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0],ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1]};
function heldDir(){let x=0,y=0;for(const k of keysHeld){const v=KD[k];if(v){x+=v[0];y+=v[1]}}x=Math.sign(x);y=Math.sign(y);return x||y?[x,y]:null}

// ---------- every frame: arrival, walking, camera ----------
const _worldTick67=worldTick;
worldTick=function(dt){_worldTick67(dt);if(!started||!S)return;const p=P();
 if(exploring&&(!AST||AST.pi!==S.cur)){if(!p.col){exitExplore(true);return}if(p.core===undefined||!p.astro){openWorld(S.cur);renderAll();startArrival(S.cur)}else{astFor(S.cur);AST.state='wake';AST.t=0;astFix()}}
 if(!exploring&&p.astro)astFor(S.cur);
 if(arrive){arrive.t+=dt;if(arrive.t>=2.1&&AST.state==='hidden'){AST.state='stand';AST.t=0;astClear()}if(arrive.t>=ARR_T)arrive=null}
 if(AST&&AST.pi===S.cur){AST.t+=dt;if(AST.state==='wake'&&AST.t>1.3)AST.state='stand';if(exploring&&!arrive)astStep(dt)}
 // the camera follows the astronaut, unless the player dragged the map since it last set off
 if(exploring&&AST&&AST.pi===S.cur&&followOn){const[lx,ly]=locOf(AST.pi,AST.x,AST.y),tx=lx*TS+TS/2,ty=TOP+ly*TS,k=1-Math.exp(-dt*5);view.cx+=(tx-view.cx)*k;view.cy+=(ty-view.cy)*k;clampView()}};
// a drag (or a pinch) on the map stops the following until the next walk
{let down=null;wc.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});wc.addEventListener('pointermove',e=>{if(down&&e.buttons&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>8&&exploring)followOn=false});
 addEventListener('pointerup',()=>{down=null})}

// ---------- taps and keys ----------
const _worldTap67=worldTap;
worldTap=function(cxp,cyp){if(!exploring)return _worldTap67(cxp,cyp);const[qx,qy]=toCv(cxp,cyp),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s-TOP,tx=Math.floor(X/TS),ty=Math.floor(Y/TS),o=mapOff(P().size);
 if(walkTo(tx+o,ty+o))sfx('click')};
const _tileClick67=tileClick;tileClick=function(i){if(exploring)return;return _tileClick67(i)};window.__SC.tileClick=tileClick;
addEventListener('keydown',e=>{if(!started||e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,textarea'))return;const open=$('modal').style.display==='flex';
 if((e.key==='e'||e.key==='E')&&!open&&!(typeof MG!=='undefined'&&MG)){e.preventDefault();e.stopImmediatePropagation();exploring?exitExplore():enterExplore();return}
 if(!exploring)return;
 if(e.key==='Escape'&&!open){e.stopImmediatePropagation();exitExplore();return}
 if(KD[e.key]&&!open){e.preventDefault();e.stopImmediatePropagation();keysHeld.add(e.key);if(AST&&AST.path.length>1)AST.path=AST.path.slice(0,1)}},true);
addEventListener('keyup',e=>{keysHeld.delete(e.key);if(e.key.length===1){keysHeld.delete(e.key.toLowerCase());keysHeld.delete(e.key.toUpperCase())}});
addEventListener('blur',()=>keysHeld.clear());
// Layout mode and Explore don't mix
const _enterLayout67=enterLayout;enterLayout=function(){exitExplore(true);_enterLayout67()};

// ---------- the button ----------
$('bLay').insertAdjacentHTML('afterend','<button class="btn" id="bExpl"></button>');
$('bExpl').onclick=()=>{exploring?exitExplore():enterExplore()};
const _renderBottom67=renderBottom;renderBottom=function(){_renderBottom67();const b=$('bExpl');if(b){b.innerHTML=`${ic('scan')}Explore`;b.classList.toggle('on',exploring)}};
renderBottom();

// ---------- drawing ----------
// the astronaut, from small pixel pictures (2 px per pixel), facing right; feet at (x, y). 4.0.1: white suit, orange
// accents. O navy outline, W suit, s suit shade (light from top-left), V visor, C glint, L visor glow (the helmet
// light), A / a orange and its shade, H oxygen hose, R antenna tip
const AST_HEAD=['.....R........','.....O........','....OOOOO.....','...OWWWWWO....','..OWWOOOOOO...','..OWOCVVVVO...','..OWOVVVLVO...','.HOWsOOOOOO...','.H.OsssssO....'];
const AST_LEGS=['...OWWOssO....','..OAAOOaaO....','..OOOO.OOOO...'];
const AST_BODY=['.HOWWWWWssO...','.HOWOAAWOsO...','..OAOWWWOaO...'];
const AST_PIX={
 stand:[...AST_HEAD,...AST_BODY,...AST_LEGS],
 step:[...AST_HEAD,...AST_BODY,'..OWWO.OssO...','.OAAO...OaaO..','.OOOO...OOOO..'],
 arms:['.....R........','.OO..O....OO..','OAAOOOOOOOaaO.','OAAOWWWWWOaaO.','.OWWWOOOOOOsO.','.OWWOCVVVVOsO.','.OWWOVVVLVOsO.','..OWsOOOOOOO..','...OsssssOO...',
  '...OWWWWssO...','...OWAAWssO...','...OWWWWssO...',...AST_LEGS],
 sit:[...AST_HEAD,'.HOWWWWWssO...','.HOWOAAWOOOO..','..OAOWWWWWsAAO','...OOOOssOaaaO','..........OOOO']};
const AST_COL={O:'#121833',W:'#f4f6fd',s:'#aeb7cf',V:'#1d2b4f',C:'#e4f6ff',A:'#ff8c2e',a:'#cc6318',H:'#2c3352',R:'#ff4d4d'};
const AST_CX=6.5;                                                        // the column line the body is centred on
function drawAstro(x,y,o){const k=o.sit?'sit':o.arms?'arms':o.mv&&Math.floor(o.ph||0)%2?'step':'stand',T=AST_PIX[k],s=2,d=o.dir||1,X=Math.round(x);
 const by=o.hover?Math.round(Math.sin(wt*4)*1.5)*s:0,L=o.light??1,lamp=L>.5?'#6ef6ff':L>.2?'#2b9fc0':'#1e4a66';
 const oy=Math.round(y-T.length*s-by),left=(c,n=1)=>X+Math.round((d>0?c-AST_CX:AST_CX-c-n)*s);
 const cell=(c,r,n,m,col)=>R_(left(c,n),oy+r*s,n*s,m*s,col);
 if(!o.sit){const gy=y+(o.hover?6:0);R_(X-11,gy-1,22,4,'rgba(8,11,30,.25)');R_(X-8,gy,16,3,'rgba(8,11,30,.45)')}
 if(o.hover){const f=Math.floor(wt*12)%2;cell(0,9,3,4,AST_COL.O);cell(.5,9.5,2,3,'#8b93ad');cell(.5,10.5,2,.5,AST_COL.A);        // jet pack
  cell(.5,13,2,2+f,'#ff9f43');cell(1,13,1,1+f,'#fff3a6')}
 let lx=null,ly=0;
 for(let r=0;r<T.length;r++)for(let c=0;c<T[r].length;c++){const ch=T[r][c];if(ch==='.')continue;if(ch==='L'){lx=c;ly=r}cell(c,r,1,1,ch==='L'?lamp:AST_COL[ch])}
 if(L>.5&&lx!==null){wx.globalAlpha=.3*L;R_(left(lx)-3,oy+ly*s-3,s+6,s+6,'#6ef6ff');wx.globalAlpha=1}}
// a rock to sit on, under the seat
function drawRock(x,y,d){const c=x-(d>0?3:-3);R_(c-11,y-7,22,7,'#0f1424');R_(c-10,y-8,20,6,'#4b5168');R_(c-8,y-10,15,3,'#5d647e');R_(c-6,y-11,9,2,'#6d7590');R_(c-10,y-3,20,2,'#3a3f55');R_(c-11,y,22,2,'rgba(0,0,0,.3)')}
// "zzz": three little Zs drifting up
function drawZzz(x,y){for(let k=0;k<3;k++){const ph=(wt*.5+k/3)%1,s=k===2?2:1,zx=Math.round(x+8+ph*8+k*2),zy=Math.round(y-40-ph*24);wx.globalAlpha=(1-ph)*.95;const c='#dff6ff';
  R_(zx,zy,4*s,s,c);R_(zx+2*s,zy+s,s,s,c);R_(zx+s,zy+2*s,s,s,c);R_(zx,zy+3*s,4*s,s,c)}wx.globalAlpha=1}
// the ship: comes down with a flame, lands, opens, lifts off again
function drawLander(x,y,k){const r=(a,b,w,h,c)=>R_(Math.round(x+a),Math.round(y+b),w,h,c);
 if(k.flame){const f=Math.floor(wt*16)%2;r(-4,0,8,6+f*3,'#ff9f43');r(-2,0,4,9+f*2,'#fff3a6')}
 r(-10,-6,4,6,'#3a3f55');r(6,-6,4,6,'#3a3f55');r(-12,-1,6,2,'#5d647e');r(6,-1,6,2,'#5d647e');                  // legs
 r(-8,-26,16,22,'#0f1424');r(-7,-25,14,20,'#c3cbe0');r(-7,-25,4,20,'#e8ecf7');r(3,-25,4,20,'#9aa6c0');            // hull
 r(-5,-34,10,9,'#0f1424');r(-4,-33,8,8,'#d9dff0');r(-2,-31,4,3,'#7dd3fc');                                        // nose and window
 r(-7,-12,14,2,'#ff9f43');if(k.open){r(-4,-10,8,8,'#1b2030');r(-3,-9,6,6,'#fff3a6')}else r(-4,-10,8,8,'#7b88a6')}
const _drawV67=drawV35;
drawV35=function(pi){_drawV67(pi);if(typeof drawFinds==='function')drawFinds(pi);const p=S.pl[pi];if(!p.col||!p.astro)return;const A=astFor(pi);if(!A)return;
 const[lx,ly]=locOf(pi,A.x,A.y),x=lx*TS+TS/2,y=TOP+ly*TS+TS-6,hover=pi===7;
 if(arrive&&arrive.pi===pi){const t=arrive.t,[ax,ay]=locOf(pi,arrive.ax,arrive.ay),sx=ax*TS+TS/2+20,gy=TOP+ay*TS+TS-4;let sy=gy,flame=false,open=false;
  if(t<1.3){const k=1-t/1.3;sy=gy-k*k*260;flame=true}else if(t<2.6){open=t>1.6;if(t<1.6)for(let n=0;n<2;n++)spawn('smoke',sx+(Math.random()-.5)*20,gy,1)}else{const k=(t-2.6)/1;sy=gy-k*k*300;flame=true}
  drawLander(sx,sy,{flame,open});
  if(A.state==='hidden'){if(t>1.7){const k=Math.min(1,(t-1.7)/.4);drawAstro(sx-4-k*16,y-(1-k)*10,{dir:-1,light:1,mv:1,ph:wt*8})}return}}
 if(A.state==='sit'){drawRock(x,y,A.dir);drawAstro(x,y-8,{sit:1,light:.15,dir:A.dir});if(!exploring)drawZzz(x,y);return}
 if(A.state==='wake'){const t=A.t;const hop=t<.3?Math.sin(t/.3*Math.PI)*8:0,light=t<.3?.15:t<.8?(Math.floor(t*10)%2?1:.15):1,arms=t>.75&&t<1.25;
  drawAstro(x,y-hop,{light,arms,dir:A.dir,hover});return}
 drawAstro(x,y,{mv:A.state==='walk',ph:wt*10,light:exploring?1:.4,dir:A.dir,hover});
 // where it is walking to
 if(exploring&&A.path.length>1){const[gx,gy]=locOf(pi,...A.path[A.path.length-1]),pu=.4+.3*Math.sin(wt*6);wx.globalAlpha=pu;wx.strokeStyle='#7dffb0';wx.lineWidth=2;wx.strokeRect(gx*TS+4,TOP+gy*TS+4,TS-8,TS-8);wx.globalAlpha=1}};

// ---------- guides ----------
TUTS.explore={n:'Exploring',when:()=>exploring&&!!AST&&!arrive&&AST.state!=='hidden',steps:[
 {text:'This is <b>Explore</b> mode. Tap the ground to walk there (on PC: click, or hold <b>WASD</b> / the arrow keys). The mist clears wherever your astronaut walks.',at:()=>null,btn:'Got it'},
 {text:'You can\'t build while exploring, but your colony keeps running. Tap <b>Explore</b> again (or press Esc) to go back to building. The astronaut waits where you leave it.',at:()=>$('bExpl'),btn:'Got it'}]};
TUTS.mist={n:'Thick mist',when:()=>exploring&&!!S._thick&&performance.now()-thickT>2600,   // after the "Reach X" toast has been read
 steps:[
 {text:'This mist is too thick to cross yet. The rings around your colony open as it grows: <b>Settlement</b>, <b>Metropolis</b>, <b>Interplanetary</b> and the <b>Galactic Hub</b>.',at:()=>null,btn:'Got it'}]};

window.__SC.explore={AST_SPEED,ARR_T,walkable,pathTo,enterExplore,exitExplore,walkTo,landSpot,astFor,get exploring(){return exploring},get AST(){return AST},get arrive(){return arrive},keysHeld};
