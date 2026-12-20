// ================= STATE =================
let S,sel=null,speed=1,paused=false,started=false,moving=null,openIdx=null,layoutMode=false;const lsel=new Set();
const START=2*MW+2;
function newPlanet(i){const p={grid:new Array(MW*MW).fill(null),size:i===7?12:6,col:i===0,stock:0,scan:null,dep:{}};if(i===7)p.plat={};return p}
function newState(){
 const s={v:SAVE_V,cr:300,mi:20,fo:60,ox:60,rs:0,lq:0,rm:0,ice:0,mag:0,he:0,bio:0,grav:0,sulf:0,shd:0,pop:5,hap:60,pl:PLANETS.map((_,i)=>newPlanet(i)),cur:0,stage:0,mis:0,t:0,nextEv:110,flare:0,dust:0,won:false,music:true,sfx:true,rates:{},ship:{},rank:0,infl:0,mega:{},track:null,seen:'',ext:{},beams:[],nid:0,tut:{}};
 s.pl[0].grid[START]={t:'hab',l:1,dis:0};s.pl[0].grid[START+1]={t:'solar',l:1,dis:0};
 return s;
}
// ---- save system (3.1+): versioned, migrated on load, with a backup copy ----
// SAVE_V goes up whenever the save format changes; add a step to MIGRATE for each new version.
// Test Lab (js/dev.js): with ?lab=1, only on localhost (or ?dev=1 away from the live site), every save key is the lab's
// own (sclab_...), so a test scenario can never touch a player's save.
// a Test Lab scenario was just chosen (js/dev.js labLoad) but the address lost ?lab=1 on the way (a remembered redirect): go to the lab
if(!/[?&]lab=1(&|$)/.test(location.search)&&sessionStorage.getItem('sclab_go')&&(/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)||(/[?&]dev=1(&|$)/.test(location.search)&&!/github\.io$/.test(location.hostname))))location.replace(location.pathname.replace(/[^/]*$/,'')+'?lab=1'+(/[?&]dev=1(&|$)/.test(location.search)?'&dev=1':''));
const LAB=/[?&]lab=1(&|$)/.test(location.search)&&(/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)||(/[?&]dev=1(&|$)/.test(location.search)&&!/github\.io$/.test(location.hostname)));
const LABK=k=>LAB?k.replace('starcolony','sclab'):k;
const SAVE_KEY=LABK('starcolony_save'),SAVE_BAK=LABK('starcolony_save_backup'),SAVE_V=3;
// Stage 6b: before a format-2 save (20-wide grid) is moved to the 40-wide grid, a copy is kept here (Menu -> Backups)
const MAP_BAK=LABK('starcolony_save_v2map');
// 4.0 is a fresh start: a 3.1 save (format 1) is copied here on first open and a new colony begins. Never deleted.
const ARCH_KEY=LABK('starcolony_save_31');
const MIGRATE={
 // 1: 3.1. 2: 3.5 (beams, deposits, tutorials). Format-1 saves are archived, not migrated (3.5 is a fresh start).
 // 3: Stage 6b, the grid goes from 20 to 40 tiles wide. Tile numbers are re-counted (same x, y), Venus Platforms too,
 // and deposit keys (absolute x,y on the 20-wide world) move 10 tiles, the new world's centre. Only 20-wide grids move.
 3:s=>{const sh=(MW-MW0)/2,re=i=>{i=+i;return Math.floor(i/MW0)*MW+i%MW0};
  for(const p of s.pl){if(!p||!Array.isArray(p.grid)||p.grid.length!==MW0*MW0)continue;const g=new Array(MW*MW).fill(null);p.grid.forEach((b,i)=>{if(b)g[re(i)]=b});p.grid=g;
   if(p.plat){const o={};for(const k in p.plat)o[re(k)]=p.plat[k];p.plat=o}
   if(p.dep){const o={};for(const k in p.dep){const[x,y]=k.split(',').map(Number);o[(x+sh)+','+(y+sh)]=p.dep[k]}p.dep=o}}},
};
function saveData(){const c=Object.assign({},S);for(const k in c)if(k[0]==='_')delete c[k];c.v=SAVE_V;c.ver=window.GAME_VERSION;c.when=Date.now();return c}
let lastBak=0;
const saveJSON=o=>JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:v);
function save(){try{const j=saveJSON(saveData());localStorage.setItem(SAVE_KEY,j);if(Date.now()-lastBak>60000){lastBak=Date.now();localStorage.setItem(SAVE_BAK,j)}}catch(e){}}
window.__saveNow=()=>{if(started)save()};
function upgradeSave(s){if(!s||typeof s!=='object'||!Array.isArray(s.pl)||s.pl.length<6||s.pl.length>PLANETS.length)throw new Error('bad save');
 while(s.pl.length<PLANETS.length)s.pl.push(newPlanet(s.pl.length));                // Ceres, Venus and Proxima b (3.5) join older saves
 let v=s.v||1;while(v<SAVE_V){v++;if(MIGRATE[v])MIGRATE[v](s)}s.v=SAVE_V;
 const base=newState();for(const k in base)if(s[k]===undefined)s[k]=base[k];
 s.pl.forEach((p,i)=>{const b=newPlanet(i);for(const k in b)if(p[k]===undefined)p[k]=b[k];if(p.grid.length!==MW*MW)throw new Error('bad grid')});
 return s}
let loadNote='';
function load(){for(const key of[SAVE_KEY,SAVE_BAK]){try{const t=localStorage.getItem(key);if(!t)continue;const raw=JSON.parse(t);
  if((raw.v||1)<2){if(!localStorage.getItem(ARCH_KEY))localStorage.setItem(ARCH_KEY,t);continue}   // 3.1 colony: archive it, start fresh
  if(raw.v===2&&key===SAVE_KEY&&!localStorage.getItem(MAP_BAK))try{localStorage.setItem(MAP_BAK,t)}catch(e){}   // keep the 20-wide save before it moves
  const s=upgradeSave(raw);if(key===SAVE_BAK)loadNote='Your save had a problem, so the backup copy from a minute earlier was loaded.';return s}catch(e){try{localStorage.setItem(LABK('starcolony_save_broken_')+Date.now(),localStorage.getItem(key)||'')}catch(_){}}}return null}
const P=()=>S.pl[S.cur],PD=()=>PLANETS[S.cur];
const tileXY=i=>[i%MW,Math.floor(i/MW)];
const each=f=>S.pl.forEach((p,pi)=>{if(p.col)p.grid.forEach((g,i)=>{if(g)f(g,pi,i)})});
const count=t=>{let n=0;each(g=>{if(g.t===t)n++});return n};
const countOn=(pi,t)=>S.pl[pi].col?S.pl[pi].grid.filter(g=>g&&(!t||g.t===t)).length:0;
const colonized=()=>S.pl.filter(p=>p.col).length;
const trait=(pi,id)=>S.pl[pi].scan===id;
const isVent=(pi,i)=>(pi===3&&!trait(3,'calm')&&i!==START&&h01(3*7777+lk(i))<.1)||(pi===7&&!(S.pl[7].plat&&S.pl[7].plat[i]));
const pmod=(pi,t)=>{let m=PLANETS[pi].mod[t];if(m===undefined)m=1;if(pi===4&&t==='solar'&&trait(4,'clear'))m=.7;if(pi===7&&t==='solar'&&trait(7,'bright'))m*=1.25;if(pi===1&&MINING.has(t)&&trait(1,'rich'))m*=1.25;if(pi===2&&t==='farm'&&trait(2,'warm'))m*=1.2;if(pi===5&&t==='farm'&&trait(5,'lush'))m*=1.3;return m};
const kmod=(pi,k)=>(pi===2&&k==='ice'&&trait(2,'deep'))||(pi===3&&k==='mag'&&trait(3,'crys'))||(pi===4&&k==='he'&&trait(4,'seas'))||(pi===5&&k==='bio'&&trait(5,'spore'))||(pi===6&&k==='grav'&&trait(6,'dense'))?1.5*(pi===6&&k==='grav'?1.5:1):(pi===6&&k==='grav'?1.5:1);
const enMod=pi=>pi===3?1.5*(trait(3,'hot')?1.25:1):1;

// ================= AUDIO =================
let AC=null,musG,sfxG;
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const m=AC.createGain();m.gain.value=.8;m.connect(AC.destination);musG=AC.createGain();musG.gain.value=S.music?.5:0;musG.connect(m);sfxG=AC.createGain();sfxG.gain.value=S.sfx?.5:0;sfxG.connect(m);music()}catch(e){AC=null}}
function tone(f,d,type='sine',v=.3,w=0,slide=0,dest){if(!AC)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+d+.05)}
const SFX={
 click:()=>{tone(1200,.035,'sine',.12,0,900);tone(2400,.02,'triangle',.04)},
 build:()=>{tone(300,.12,'square',.11,0,600);tone(600,.15,'triangle',.2,.08,900)},
 up:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.18,'triangle',.2,i*.07)),
 err:()=>tone(140,.25,'sawtooth',.14,0,90),
 del:()=>tone(400,.3,'sawtooth',.14,0,60),
 goal:()=>[659,784,988,1318].forEach((f,i)=>tone(f,.3,'sine',.24,i*.1)),
 stage:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.5,'triangle',.2,i*.12));tone(196,1.2,'sine',.24,.6)},
 alarm:()=>{for(let i=0;i<4;i++){tone(880,.15,'square',.11,i*.3);tone(660,.15,'square',.11,i*.3+.15)}},
 good:()=>[784,988,1175].forEach((f,i)=>tone(f,.25,'sine',.2,i*.08)),
 coin:()=>{tone(1320,.08,'square',.09);tone(1760,.15,'square',.09,.06)},
 boom:()=>{tone(160,.5,'sawtooth',.2,0,40);tone(90,.6,'square',.12,.05,30)},
 scan:()=>{for(let i=0;i<6;i++)tone(600+i*180,.12,'sine',.12,i*.09)},
 whoosh:()=>tone(200,.6,'sawtooth',.05,0,900),
 launch:()=>{tone(80,1.6,'sawtooth',.18,0,400);[523,659,784,1046,1318].forEach((f,i)=>tone(f,.4,'triangle',.18,.8+i*.1))}
};
const sfx=n=>{if(AC&&S.sfx)try{SFX[n]()}catch(e){}};
document.addEventListener('pointerdown',e=>{if(e.target.closest('.btn,.pl,.bb,.mb,[data-close],.ml'))sfx('click')},{capture:true});
const vibe=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const mf=m=>440*Math.pow(2,(m-69)/12),MSP=60/104/2;
const PROG=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]];
const MEL=[[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],
 [76,0,0,74,72,0,69,0],[72,0,0,69,65,0,0,0],[67,0,72,0,76,0,74,72],[74,0,0,0,71,0,0,0],
 [79,0,76,0,72,0,76,79],[77,0,72,0,69,0,72,77],[76,0,79,0,84,0,83,79],[79,0,0,74,71,0,0,0]];
let mStep=0,mNext=0,mTimer=null,arpBus=null,noiseB=null;
function menv(g,t,v,a,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d)}
function mosc(type,f,t,v,a,d,dest){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);menv(g,t,v,a,d);o.connect(g).connect(dest||musG);o.start(t);o.stop(t+d+.05);return o}
function pad(ch,t){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;f.connect(musG);const len=MSP*8+.6;
 ch.forEach(n=>{[-7,7].forEach(det=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=mf(n-12);o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.025,t+.5);g.gain.setValueAtTime(.025,t+len-.6);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g).connect(f);o.start(t);o.stop(t+len+.05)})})}
function mhat(t,v){if(!noiseB){noiseB=AC.createBuffer(1,AC.sampleRate*.1,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;f.type='highpass';f.frequency.value=7500;menv(g,t,v,.002,.05);s.connect(f).connect(g).connect(musG);s.start(t);s.stop(t+.08)}
function mkick(t){const o=mosc('sine',130,t,.28,.004,.2);o.frequency.exponentialRampToValueAtTime(45,t+.16)}
function mstep(t){const bar=(mStep>>3)%MEL.length,e=mStep&7,ch=PROG[bar%4],intro=bar<4;
 if(e===0)pad(ch,t);
 const an=ch[[0,1,2,1,0,1,2,1][e]]+12+(e>=4?12:0);mosc('triangle',mf(an),t,.07,.004,.28,arpBus);
 if(e===0||e===3||e===6)mosc('sine',mf(ch[0]-24),t,.22,.01,.35);
 const m=MEL[bar][e];if(m){mosc('sine',mf(m),t,.12,.005,1.1);mosc('sine',mf(m)*2,t,.03,.003,.4)}
 if(!intro){if(e===0||e===4)mkick(t);mhat(t,e%2?.045:.02)}
 mStep++}
function msched(){if(!AC||!S.music||AC.state!=='running'||window.__introMusic)return;if(mNext<AC.currentTime)mNext=AC.currentTime+.05;while(mNext<AC.currentTime+.25){mstep(mNext);mNext+=MSP}}
function music(){if(mTimer)return;const d=AC.createDelay(1);d.delayTime.value=MSP*1.5;const fb=AC.createGain();fb.gain.value=.32;const wet=AC.createGain();wet.gain.value=.45;arpBus=AC.createGain();arpBus.connect(musG);arpBus.connect(d);d.connect(fb).connect(d);d.connect(wet).connect(musG);mTimer=setInterval(msched,40)}

// ================= SPACE BACKGROUND =================
const cv=document.getElementById('bg'),cx=cv.getContext('2d');let stars=[],shoot=null;
function rsz(){cv.width=innerWidth;cv.height=innerHeight;stars=Array.from({length:150},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,z:Math.random()*1.5+.3,p:Math.random()*6}))}
addEventListener('resize',rsz);rsz();
function shade(hex,k){const n=parseInt(hex.slice(1),16);const r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(r)},${f(g)},${f(b)})`}
function drawBg(ts){
 const W=cv.width,H=cv.height,pd=S?PLANETS[S.cur]:PLANETS[0];
 cx.fillStyle='#05060f';cx.fillRect(0,0,W,H);
 const neb=cx.createRadialGradient(W*.15,H*.2,10,W*.15,H*.2,W*.8);neb.addColorStop(0,'rgba(110,60,200,.22)');neb.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=neb;cx.fillRect(0,0,W,H);
 for(const s of stars){s.y+=s.z*.06;if(s.y>H){s.y=0;s.x=Math.random()*W}const a=.5+.5*Math.sin(ts/700+s.p);cx.fillStyle=`rgba(205,218,255,${a*.85})`;cx.fillRect(s.x,s.y,s.z,s.z)}
 const R=Math.max(W,H)*.42,px=W*.92,py=H*1.02;
 const gl=cx.createRadialGradient(px,py,R*.9,px,py,R*1.25);gl.addColorStop(0,pd.glow+'55');gl.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(px,py,R*1.25,0,7);cx.fill();
 const pg=cx.createRadialGradient(px-R*.45,py-R*.45,R*.1,px,py,R);pg.addColorStop(0,pd.col);pg.addColorStop(.75,shade(pd.col,-.45));pg.addColorStop(1,shade(pd.col,-.75));cx.fillStyle=pg;cx.beginPath();cx.arc(px,py,R,0,7);cx.fill();
 if(!shoot&&Math.random()<.004)shoot={x:Math.random()*W,y:Math.random()*H*.4,l:1};
 if(shoot){cx.strokeStyle=`rgba(255,255,255,${shoot.l})`;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(shoot.x,shoot.y);cx.lineTo(shoot.x-60,shoot.y-25);cx.stroke();shoot.x+=9;shoot.y+=4;shoot.l-=.025;if(shoot.l<=0)shoot=null}
 requestAnimationFrame(drawBg);
}
requestAnimationFrame(drawBg);

// ================= CAMERA =================
const wc=document.getElementById('world');let wx=wc.getContext('2d');   // let: js/world.js draws the ground cache through it
const view={s:1,z:0,cx:0,cy:0,ox:0,oy:0,dpr:1,ready:false};
const G={x:0,y:0,w:1,h:1};
if(window.ResizeObserver){let rq=0;const ro=new ResizeObserver(()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>{if(typeof resizeWorld==='function')resizeWorld()})});setTimeout(()=>{ro.observe(wc);ro.observe(document.getElementById('gridwrap'))},0)}
function resizeWorld(){const r=document.getElementById('gridwrap').getBoundingClientRect();const dpr=Math.min(3,window.devicePixelRatio||1);view.dpr=dpr;const cr=wc.getBoundingClientRect();wc.width=Math.max(1,Math.round(cr.width*dpr));wc.height=Math.max(1,Math.round(cr.height*dpr));G.x=(r.left-cr.left)*dpr;G.y=(r.top-cr.top)*dpr;G.w=Math.max(1,r.width*dpr);G.h=Math.max(1,r.height*dpr);const key=wc.width;if(S&&started){if(!view.ready)resetView();else clampView()}view.key=key}   // a resize (scrollbar, toolbar, rotation) keeps the camera where the player put it (17 Dec 2026: it jumped back to the centre after Explore)
const mapW=()=>P().size*TS, mapH=()=>TOP+P().size*TS;
function fitScale(){const s=Math.min(G.w/(mapW()+TS*1.5),G.h/(mapH()+TS*1.5));return s>=1?Math.floor(s):s}
function zoomSteps(){const f=fitScale(),mx=Math.max(Math.ceil(f),Math.floor(Math.min(G.w,G.h)/(4.5*TS)));const L=[f];for(let z=Math.floor(f)+1;z<=mx;z++)L.push(z);return L}
// The default view. Zoom stays in whole steps (crisp pixels). In the PC layout, when the whole map only fits at 1x
// but about 75% of it or more (72%+) is in view at 2x, start at 2x: the player drags to pan and presses - to see everything.
// Phones keep the fit-to-screen view.
const PC_LAYOUT=window.matchMedia('(min-width:1000px) and (orientation:landscape)');
function startScale(){const f=fitScale();if(!PC_LAYOUT.matches||f>=2||!zoomSteps().includes(2))return f;
 const seen=Math.min(1,G.w/(2*mapW()))*Math.min(1,G.h/(2*mapH()));return seen>=.72?2:f}
function resetView(){view.z=startScale();view.cx=mapW()/2;view.cy=mapH()/2;view.ready=true}
// topPad: canvas px at the top of the map that something sits on (the phone building chip, js/feel.js): the map can always be moved
// (or is centred) so that its top row is below it
let topPad=0;
function clampView(){const L=zoomSteps();if(view.z<L[0])view.z=L[0];if(view.z>L[L.length-1])view.z=L[L.length-1];const z=view.z,W=mapW(),H=mapH(),hw=G.w/2/z,hh=G.h/2/z,M=TS*2;
 view.cx=W+2*M<=hw*2?W/2:Math.max(hw-M,Math.min(W+M-hw,view.cx));{const tp=topPad/z;view.cy=H+2*M+tp<=hh*2?hh-Math.max(hh-H/2,tp):Math.max(hh-M-tp,Math.min(H+M-hh,view.cy))}
 view.s=z;view.ox=Math.round(G.x+G.w/2-view.cx*z);view.oy=Math.round(G.y+G.h/2-view.cy*z)}
function zoomBy(dir,ax,ay){const L=zoomSteps();let i=L.findIndex(z=>Math.abs(z-view.z)<1e-6);if(i<0)i=0;const ni=Math.max(0,Math.min(L.length-1,i+dir));if(ni===i)return;
 if(ax===undefined){ax=G.x+G.w/2;ay=G.y+G.h/2}
 const wxp=(ax-view.ox)/view.z,wyp=(ay-view.oy)/view.z,nz=L[ni];view.z=nz;view.cx=wxp-(ax-G.x-G.w/2)/nz;view.cy=wyp-(ay-G.y-G.h/2)/nz;clampView()}
// pointer input: drag to pan, pinch to zoom, tap to act
const ptrs=new Map();let drag=null,pinch=null,pinched=false;
// only the primary mouse button (or touch / pen) taps or drags the map; right / middle never do
wc.addEventListener('pointerdown',e=>{if(!started||(e.pointerType==='mouse'&&e.button!==0))return;try{wc.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===1){drag={x:e.clientX,y:e.clientY,cx:view.cx,cy:view.cy,moved:false};pinched=false}
 else if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};pinched=true;if(drag)drag.moved=true}});
wc.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size>=2&&pinch){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),[mx,my]=toCv((a.x+b.x)/2,(a.y+b.y)/2);
  if(d/pinch.d>1.22){zoomBy(1,mx,my);pinch.d=d}else if(d/pinch.d<.82){zoomBy(-1,mx,my);pinch.d=d}return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>8)drag.moved=true;if(drag.moved&&!pinched){const kx=wc.width/wc.getBoundingClientRect().width;view.cx=drag.cx-dx*kx/view.z;view.cy=drag.cy-dy*wc.height/wc.getBoundingClientRect().height/view.z;clampView()}}});
const endPtr=e=>{if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
 if(ptrs.size===0){if(drag&&!drag.moved&&!pinched)worldTap(e.clientX,e.clientY);drag=null}else if(ptrs.size===1){const[p]=[...ptrs.values()];drag={x:p.x,y:p.y,cx:view.cx,cy:view.cy,moved:true}}};
wc.addEventListener('pointerup',endPtr);wc.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);if(ptrs.size===0){drag=null;pinch=null}});
let wAcc=0,wT=0;wc.addEventListener('wheel',e=>{e.preventDefault();const now=performance.now();if(now-wT>250)wAcc=0;wT=now;wAcc+=e.deltaY*(e.deltaMode===1?40:1)*(e.ctrlKey?3:1);if(Math.abs(wAcc)<100)return;zoomBy(wAcc<0?1:-1,...toCv(e.clientX,e.clientY));wAcc=0},{passive:false});
// Right-click anywhere in the game cancels: building selection, moving, beam mode, a layout selection, an open window.
// The browser's context menu stays off, except in text fields (save codes can be copied and pasted).
function cancelAll(){let did=false;
 if($('modal').style.display==='flex'){closeModal();did=true}
 if(sel){sel=null;did=true}if(moving!==null){moving=null;did=true}
 if(typeof beamMode!=='undefined'&&beamMode){beamCancel();did=true}
 if(layoutMode&&lsel.size){lsel.clear();if(typeof renderLBar==='function')renderLBar();did=true}
 if(did){renderBuild();renderRes();toast('Cancelled')}return did}
document.addEventListener('contextmenu',e=>{if(e.target.closest('textarea,input'))return;e.preventDefault();if(started)cancelAll()});
function toCv(px,py){const r=wc.getBoundingClientRect();return[(px-r.left)*wc.width/r.width,(py-r.top)*wc.height/r.height]}
function worldTap(cxp,cyp){sfx('click');const n=P().size,[qx,qy]=toCv(cxp,cyp);const X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s-TOP;
 const tx=Math.floor(X/TS);let ty=Math.floor(Y/TS);if(tx<0||tx>=n||ty>=n||Y<-TS){if(P().col)toast(isDepo(S.cur,tx,ty)?'A crystal deposit outside your colony border.<br><span style="font-size:12px">Expand the map to mine it.</span>':'Outside colony border.<br><span style="font-size:12px">Expand the map to build here.</span>');return}
 const p=P(),placing=sel||moving!==null;
 if(!placing&&ty+1<n&&(ty<0||!p.grid[ty*MW+tx])){const below=p.grid[(ty+1)*MW+tx];if(below){const h=SPR[below.t].height,top=(ty+2)*TS-h;if(Y>=top){tileClick((ty+1)*MW+tx);return}}}
 if(ty<0)return;tileClick(ty*MW+tx)}

// ================= WORLD RENDER =================
let popAt={},parts=[],walkers=[],wKey='',meteors=[],rockets=[],wt=0,shipT={},booms=[],shakeT=0;   // booms: meteor impacts (flash, ring, scorch); shakeT: camera shake left (s)
function screenOf(i){const r=wc.getBoundingClientRect(),[x,y]=tileXY(i);return{x:r.left+(view.ox+(x*TS+TS/2)*view.s)*r.width/wc.width,y:r.top+(view.oy+(TOP+y*TS)*view.s)*r.height/wc.height}}
function floatAt(i,txt,col){const p=screenOf(i),d=document.createElement('div');d.className='float';d.textContent=txt;if(col)d.style.color=col;d.style.left=Math.max(70,Math.min(innerWidth-70,p.x))+'px';d.style.top=Math.max(40,p.y)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
const nightAmt=()=>{const ph=(S.t%240)/240;return Math.max(0,Math.min(1,(-Math.cos(ph*Math.PI*2)-.15)/.85))};
const SUITS=['#ff9f43','#5fc8ff','#7cff9e','#ff6f86','#ffd447','#e0ccff'];
function bldList(){const p=P(),L=[];p.grid.forEach((g,i)=>{if(!g)return;const[x,y]=tileXY(i);if(x<p.size&&y<p.size)L.push(i)});return L}
function rndPt(){const n=P().size,L=bldList();if(L.length&&Math.random()<.7){const[x,y]=tileXY(L[Math.floor(Math.random()*L.length)]);return{x:x*TS+4*U+Math.random()*8*U,y:TOP+Math.min(n*TS-1,y*TS+TS+U)}}return{x:2*U+Math.random()*(n*TS-4*U),y:TOP+3*U+Math.random()*(n*TS-4*U)}}
function syncWalkers(){const p=P(),L=bldList(),key=S.cur+':'+L.length+':'+p.size+':'+S.stage+':'+(p.col?1:0);if(key===wKey)return;wKey=key;walkers=[];if(!p.col)return;
 const nW=Math.min(40,Math.ceil(L.length*.9),Math.ceil(S.pop/4)),nR=S.stage>=2?Math.min(6,Math.floor(L.length/7)):0,nD=S.stage>=3?Math.min(7,Math.floor(L.length/9)):0;
 const mk=k=>{const a=rndPt(),b=rndPt();return{k,x:a.x,y:a.y,tx:b.x,ty:b.y,wait:Math.random()*2,ph:Math.random()*6,c:SUITS[Math.floor(Math.random()*SUITS.length)],sp:(k==='w'?5+Math.random()*3:k==='r'?9:14)*U}};
 for(let i=0;i<nW;i++)walkers.push(mk('w'));for(let i=0;i<nR;i++)walkers.push(mk('r'));for(let i=0;i<nD;i++)walkers.push(mk('d'))}
function stepWalkers(dt){for(const w of walkers){if(w.wait>0){w.wait-=dt;continue}const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<.6){w.wait=w.k==='w'?.5+Math.random()*2.5:Math.random();const t=rndPt();w.tx=t.x;w.ty=t.y;continue}const m=Math.min(d,w.sp*dt*(S._short&&w.k==='w'?.5:1));w.x+=dx/d*m;w.y+=dy/d*m;w.ph+=dt*10;w.fx=dx<0}}
const R_=(x,y,w,h,c)=>{wx.fillStyle=c;wx.fillRect(x,y,w,h)};
const FXK={mine:'stone',drill:'stone',harv:'stone',quant:'stone',rmx:'metal',oxy:'bubble',ice:'bubble',market:'coin',port:'coin',gex:'coin',factory:'smoke',lab:'green',uni:'green',qins:'green',biox:'green',farm:'leaf',park:'leaf',terra:'leaf',solar:'spark',reactor:'steam',anti:'spark',dyson:'spark',gate:'spark',he3:'bubbleO',magx:'ember'};
function spawn(kind,x,y,n){for(let k=0;k<(n||1);k++){const p={x,y,vx:0,vy:0,g:0,life:1,max:1,kind};
 switch(kind){case'stone':case'metal':p.vx=(Math.random()-.5)*26;p.vy=-14-Math.random()*10;p.g=70;p.max=p.life=.7;p.c=kind==='metal'?(Math.random()<.5?'#e0e6f0':'#9aa4ba'):Math.random()<.2?'#7ef0ff':'#a8957f';break;
  case'bubble':case'bubbleO':p.vx=(Math.random()-.5)*4;p.vy=-8-Math.random()*4;p.max=p.life=1.3;p.c=kind==='bubble'?'#c9f2ff':'#ffd2a1';break;
  case'coin':p.vx=(Math.random()-.5)*4;p.vy=-10;p.max=p.life=1;p.c='#ffd447';p.big=1;break;
  case'green':p.vx=(Math.random()-.5)*6;p.vy=-9;p.max=p.life=1;p.c='#7cff9e';break;
  case'leaf':p.vx=(Math.random()-.5)*8;p.vy=-6;p.max=p.life=1.4;p.c=Math.random()<.5?'#5fe082':'#3fc46a';p.sway=1;break;
  case'spark':p.vx=(Math.random()-.5)*10;p.vy=-12;p.max=p.life=.8;p.c='#fff3a6';break;
  case'gold':p.vx=(Math.random()-.5)*8;p.vy=-8;p.max=p.life=.9;p.c='#ffd36b';break;
  case'ember':p.vx=(Math.random()-.5)*8;p.vy=-14;p.max=p.life=.9;p.c=Math.random()<.5?'#ff7a3d':'#ffd447';break;
  case'smoke':case'steam':p.vx=2+Math.random()*3;p.vy=-6-Math.random()*3;p.max=p.life=1.8;p.c=kind==='smoke'?'150,155,170':'235,240,250';p.grow=1;break;
  case'fire':p.vx=(Math.random()-.5)*30;p.vy=-20-Math.random()*20;p.g=50;p.max=p.life=.9;p.c=Math.random()<.5?'#ff7a3d':'#ffd447';break}
 p.vx*=U;p.vy*=U;p.g*=U;parts.push(p)}}
function stepParts(dt){for(const p of parts){p.life-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.sway)p.vx=Math.sin(p.life*6)*6}parts=parts.filter(p=>p.life>0);if(parts.length>500)parts.splice(0,parts.length-500)}
function drawParts(){for(const p of parts){const a=Math.max(0,p.life/p.max);if(p.grow){const s=Math.round(1+(1-a)*2.5)*U;wx.fillStyle=`rgba(${p.c},${(a*.55).toFixed(2)})`;wx.fillRect(Math.round(p.x)-(s>>1),Math.round(p.y)-(s>>1),s,s)}else{wx.globalAlpha=Math.min(1,a*1.4);wx.fillStyle=p.c;wx.fillRect(Math.round(p.x),Math.round(p.y),(p.big?2:1)*U,(p.big?2:1)*U);wx.globalAlpha=1}}}
let emitT=0;
function emit(dt){emitT+=dt;if(emitT<.3)return;emitT=0;const p=P();if(!p.col)return;
 bldList().forEach(i=>{const g=p.grid[i],[x,y]=tileXY(i),sp=SPR[g.t],top=TOP+y*TS+TS-sp.height;
  if(g.dis>0){if(Math.random()<.6)spawn('smoke',x*TS+TS/2,TOP+y*TS+6*U);return}
  if(g.l===3&&Math.random()<.08)spawn('gold',x*TS+3*U+Math.random()*10*U,top+2*U);
  const k=FXK[g.t];if(!k||Math.random()>.28)return;
  if(g.t==='factory')spawn('smoke',x*TS+12*U,top+U);else if(g.t==='reactor')spawn('steam',x*TS+TS/2,top+4*U);else if(k==='stone'||k==='metal')spawn(k,x*TS+TS/2,top+sp.height-5*U,2);else spawn(k,x*TS+TS/2,top+Math.round(sp.height*.35))});
 if(S.cur===3&&!trait(3,'calm'))for(let i=0;i<MW*MW;i++){const[x,y]=tileXY(i);if(x<p.size&&y<p.size&&isVent(3,i)&&!p.grid[i]&&Math.random()<.2)spawn(Math.random()<.5?'ember':'smoke',x*TS+TS/2,TOP+y*TS+TS/2)}}
// a building's shadow and its level 2/3 base plate never change: small sprites made once (BSH, BPL)
const BSH=(()=>{const c=document.createElement('canvas');c.width=18*U;c.height=2*U;const x=c.getContext('2d'),f=(a,b,w,h,s)=>{x.fillStyle=s;x.fillRect(a,b,w,h)};
 f(3*U,0,14*U,2*U,'rgba(0,0,0,.24)');f(5*U,U,13*U,U,'rgba(0,0,0,.14)');f(U,U,14*U,U,'rgba(0,0,0,.2)');return c})();
const BPL=[2,3].map(l=>{const gd=l===3,c=gd?'#ffd36b':'#cfd6e4',cd=gd?'#a07a10':'#7b88a6',k=document.createElement('canvas');k.width=TS;k.height=3;const x=k.getContext('2d'),f=(a,b,w,h,s)=>{x.fillStyle=s;x.fillRect(a,b,w,h)};
 f(3,1,26,1,c);f(3,2,26,1,cd);f(2,0,2,3,c);f(28,0,2,3,cd);return k});
function drawBuilding(g,i,ghost){const[tx,ty]=tileXY(i),sp=SPR[g.t],h=sp.height;let dx=tx*TS,dy=TOP+ty*TS+TS-h;const base=TOP+ty*TS+TS;
 wx.drawImage(BSH,dx,base-2*U);
 const live=g.dis<=0;
 if(live&&(g.t==='drill'||g.t==='mine'||g.t==='rmx')&&(wt*1000+i*137)%1700<260)dx+=(Math.floor(wt*40)%2?1:-1)*U;
 if(live&&(g.t==='harv'||g.t==='ring'))dy+=Math.round(Math.sin(wt*2.2+i))*U;
 const pa=popAt[S.cur+':'+i];
 wx.globalAlpha=(g.dis>0?.55:1)*(ghost&&h>18*U?.45:1);
 if(pa!==undefined&&wt-pa<.4){const k=(wt-pa)/.4,sc=k<.6?.4+k*1.2:1.12-(k-.6)*.3;const w=Math.round(TS*sc),hh=Math.round(h*sc);wx.drawImage(sp,dx+TS/2-(w>>1),base-hh,w,hh)}
 else{wx.drawImage(sp,dx,dy);if(g._dim&&typeof dimOf==='function')wx.drawImage(dimOf(g.t),dx,dy)}
 // level look: base plate + beacon
 if(g.l>=2){const gd=g.l===3,c=gd?'#ffd36b':'#cfd6e4',cd=gd?'#a07a10':'#7b88a6';            // level 2: silver plate + beacon, level 3: gold + two
  wx.drawImage(BPL[gd?1:0],dx,base-3);
  const on=Math.floor(wt*1.6+i)%2,lit=gd?'#fff3a6':'#7dffb0',off=gd?'#a07a10':'#3a6a50',pole=gd?'#c99a10':'#9aa6bb';
  R_(dx+28,dy+1,1,5,pole);R_(dx+27,dy-1,3,2,on?lit:off);if(gd){R_(dx+3,dy+1,1,5,pole);R_(dx+2,dy-1,3,2,on?off:lit)}}
 wx.globalAlpha=1;
 if(!live){if(Math.floor(wt*6)%2)R_(dx+TS/2-2,dy+Math.floor(h/2),4,4,'#ff5a3d')}
 else if(sp.fx)sp.fx((a,b,w,hh,c)=>R_(dx+a,dy+b,w,hh,c),i,g._dim?wt*.35:wt,g);
}
// drawRocket, drawWalker, decor, drawVent: js/art.js
// one tile of ground: inside the map its terrain (and Venus Platforms); outside, scenery and then mist or darkness
function groundTile(pi,p,n,x,y,live){const inside=x>=0&&x<n&&y>=0&&y<n,X=x*TS,Y=TOP+y*TS;
  if(inside){const v=Math.floor(h01(pi*977+lk(y*MW+x))*4);wx.drawImage(TILES[pi][v],X,Y);if(pi===7&&p.plat&&p.plat[y*MW+x]&&typeof PLAT!=='undefined')wx.drawImage(PLAT,X,Y);if(p.core!==undefined&&typeof drawMist==='function')drawMist(pi,x,y,X,Y);if(live&&typeof tileUnder==='function')tileUnder(pi,x,y,X,Y);return}
  const k=(y+60)*131+(x+60),v=Math.floor(h01(pi*977+k*7+3)*4);wx.drawImage(TILES[pi][v],X,Y);
  if(isDepo(pi,x,y))wx.drawImage(DEPO,X,Y);else{const dv=h01(pi*5003+k*13+1);if(dv<.34)decor(pi,X,Y,dv*.55)}
  if(typeof drawMist==='function'&&drawMist(pi,x,y,X,Y))return;                       // the rest of the 40x40 world: mist (js/world.js)
  const dd=Math.max(x<0?-x:x>=n?x-n+1:0,y<0?-y:y>=n?y-n+1:0);R_(X,Y,TS,TS,`rgba(4,6,20,${Math.min(.5,.16+dd*.045).toFixed(3)})`)}
function drawWorld(){
 const p=P(),pi=S.cur,n=p.size;if(!view.ready)resetView();clampView();
 wx.setTransform(1,0,0,1,0,0);wx.clearRect(0,0,wc.width,wc.height);wx.imageSmoothingEnabled=false;
 const sh=shakeT>0?shakeT/.35*3*U*view.s:0;wx.setTransform(view.s,0,0,view.s,view.ox+Math.round(Math.sin(wt*97)*sh),view.oy+Math.round(Math.cos(wt*83)*sh));   // a short shake when a meteor lands
 // visible tile range
 const X0=Math.floor(-view.ox/view.s/TS)-1,X1=Math.ceil((wc.width-view.ox)/view.s/TS)+1,Y0=Math.floor((-view.oy/view.s-TOP)/TS)-2,Y1=Math.ceil(((wc.height-view.oy)/view.s-TOP)/TS)+2;
 const x0=Math.max(0,X0),x1=Math.min(n,X1),y0=Math.max(0,Y0),y1=Math.min(n,Y1);
 // seamless world: the planet continues past the colony border to every screen edge (scenery only)
 // the ground (and the mist) comes from a cache drawn once (js/world.js groundCache); tiles past it are drawn here
 // past the cache (only seen zoomed far out) the ground is one flat, dark colour
 const gc=typeof groundCache==='function'?groundCache(pi):null;
 if(gc){if(X0<gc.x0||Y0<gc.y0||X1>gc.x1||Y1>gc.y1)R_(X0*TS,TOP+Y0*TS,(X1-X0)*TS,(Y1-Y0)*TS,gc.far);wx.drawImage(gc.c,gc.x0*TS,TOP+gc.y0*TS);
  for(let y=Math.max(0,Y0);y<Math.min(n,Y1);y++)for(let x=Math.max(0,X0);x<Math.min(n,X1);x++)if(typeof tileUnder==='function')tileUnder(pi,x,y,x*TS,TOP+y*TS)}
 else for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++)groundTile(pi,p,n,x,y,true)
 // the decorations (rocks, plants) don't move: drawn once into a layer (js/world.js decorLayer), redrawn when the ground changes
 const dcL=typeof decorLayer==='function'?decorLayer(pi,p,n):null;if(dcL)wx.drawImage(dcL,0,TOP);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*MW+x;if(p.grid[i]||(p.core!==undefined&&!isOpen(pi,i)))continue;if(isVent(pi,i)){drawVent(x*TS,TOP+y*TS,i);continue}if(isDepo(pi,x,y)){wx.drawImage(DEPO,x*TS,TOP+y*TS);continue}const v=h01(pi*5003+lk(i));if(v<.2&&!dcL)decor(pi,x*TS,TOP+y*TS,v)}
 // soft glowing colony border
 {const bn=p.core!==undefined?p.core:n,B0=(n-bn)/2*TS,a=.35+.15*Math.sin(wt*1.6),W=bn*TS,H=bn*TS,c=PLANETS[pi].glow;wx.globalAlpha=a*.35;wx.strokeStyle=c;wx.lineWidth=3;wx.strokeRect(B0-1.5,TOP+B0-1.5,W+3,H+3);wx.globalAlpha=a;wx.lineWidth=1;wx.strokeStyle='#dff6ff';wx.strokeRect(B0-.5,TOP+B0-.5,W+1,H+1);wx.globalAlpha=1}
 if(!p.col){R_(0,TOP,n*TS,n*TS,'rgba(5,6,15,.55)');return}
 const placing=sel||moving!==null||(layoutMode&&lsel.size>0),pulse=.35+.25*Math.sin(wt*5);
 if(placing){wx.fillStyle=`rgba(125,255,176,${pulse.toFixed(2)})`;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*MW+x;if((p.grid[i]&&!lsel.has(i))||isVent(pi,i)||(p.core!==undefined&&!isOpen(pi,i)))continue;const X=x*TS,Y=TOP+y*TS;wx.fillRect(X+U,Y+U,TS-2*U,U);wx.fillRect(X+U,Y+TS-2*U,TS-2*U,U);wx.fillRect(X+U,Y+U,U,TS-2*U);wx.fillRect(X+TS-2*U,Y+U,U,TS-2*U)}}
 const D=[];
 for(const i of bldList()){const[x,y]=tileXY(i);if(x>=x0-1&&x<x1+1&&y>=y0-1&&y<y1+2)D.push({y:TOP+y*TS+TS,b:i})}
 for(const w of walkers)D.push({y:w.y+(w.k==='d'?20*U:0),w});
 D.sort((a,b)=>a.y-b.y);
 for(const d of D){if(d.b!==undefined)drawBuilding(p.grid[d.b],d.b,placing);else drawWalker(d.w)}
 if(layoutMode)for(const i of lsel){const[x,y]=tileXY(i),X=x*TS,Y=TOP+y*TS;wx.fillStyle=`rgba(255,211,107,${(pulse+.35).toFixed(2)})`;wx.fillRect(X,Y,TS,U);wx.fillRect(X,Y+TS-U,TS,U);wx.fillRect(X,Y,U,TS);wx.fillRect(X+TS-U,Y,U,TS)}
 if(moving!==null){const[x,y]=tileXY(moving),X=x*TS,Y=TOP+y*TS;wx.fillStyle=`rgba(125,255,176,${(pulse+.3).toFixed(2)})`;wx.fillRect(X,Y,TS,U);wx.fillRect(X,Y+TS-U,TS,U);wx.fillRect(X,Y,U,TS);wx.fillRect(X+TS-U,Y,U,TS)}
 drawV35(pi);
 for(const rk of rockets)if(rk.pi===pi)drawRocket(rk);
 drawParts();
 // meteors: a glowing head and a long fading trail; impacts: a scorch mark that fades, a white flash and a ring
 for(const b of booms){if(b.pi!==pi)continue;const a=Math.min(1,b.t/2.5)*.55;R_(Math.round(b.x-7*U),Math.round(b.y-3*U),14*U,6*U,`rgba(30,22,18,${a.toFixed(3)})`);R_(Math.round(b.x-4*U),Math.round(b.y-2*U),8*U,4*U,`rgba(20,14,12,${a.toFixed(3)})`);
  const e=6-b.t;if(e<.45){const r=(4+e/.45*14)*U,al=(1-e/.45);wx.strokeStyle=`rgba(255,214,120,${al.toFixed(3)})`;wx.lineWidth=U;wx.beginPath();wx.ellipse(b.x,b.y,r,r*.55,0,0,Math.PI*2);wx.stroke();if(e<.15)R_(Math.round(b.x-8*U),Math.round(b.y-8*U),16*U,16*U,`rgba(255,250,220,${((1-e/.15)*.7).toFixed(3)})`)}}
 for(const m of meteors){const k=Math.min(1,m.t/m.dur),x=m.x0+(m.x1-m.x0)*k,y=m.y0+(m.y1-m.y0)*k,dx=(m.x1-m.x0)*.018,dy=(m.y1-m.y0)*.018;
  for(let s=12;s>=1;s--)R_(Math.round(x-dx*s),Math.round(y-dy*s),(s<5?2:1)*U,(s<5?2:1)*U,`rgba(255,${Math.round(200-s*10)},61,${(.9-s*.065).toFixed(3)})`);
  R_(Math.round(x-3*U),Math.round(y-3*U),7*U,7*U,'rgba(255,190,90,.35)');R_(Math.round(x-U),Math.round(y-U),4*U,4*U,'#ffd447');R_(Math.round(x),Math.round(y),2*U,2*U,'#fffbe8')}
 const nt=nightAmt();
 if(nt>0){R_(-view.ox/view.s-2,-view.oy/view.s-2,wc.width/view.s+4,wc.height/view.s+4,`rgba(8,12,42,${(nt*.5).toFixed(3)})`);
  for(const i of bldList()){const g=p.grid[i];if(g.dis>0||g._dim)continue;const sp=SPR[g.t],[tx,ty]=tileXY(i),dx=tx*TS,dy=TOP+ty*TS+TS-sp.height;
   for(const L of sp.lights){R_(dx+L[0]-1,dy+L[1]-1,L[2]+2,L[3]+2,`rgba(255,220,120,${(nt*.22).toFixed(3)})`);R_(dx+L[0],dy+L[1],L[2],L[3],`rgba(255,236,160,${Math.min(1,nt*1.2).toFixed(3)})`)}}
  if(pi===3)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*MW+x;if(isVent(3,i)&&!p.grid[i])R_(x*TS+5*U,TOP+y*TS+7*U,6*U,3*U,`rgba(255,120,60,${(nt*.8).toFixed(2)})`)}
  for(const w of walkers)if(w.k!=='w')R_(Math.round(w.x)+(w.k==='d'?0:w.fx?-7:6),Math.round(w.y)-(w.k==='d'?20:6),1,1,`rgba(255,240,180,${(nt*.9).toFixed(2)})`)}
}
function worldTick(dt){wt+=dt;const sdt=paused?0:dt*speed;syncWalkers();stepWalkers(sdt);emit(sdt);stepParts(dt);
 for(const rk of rockets){rk.t+=dt;if(rk.t>=rk.dur&&rk.cb){rk.cb();rk.cb=null}}rockets=rockets.filter(r=>r.t<r.dur);for(const w of walkers)if(w.tmp!==undefined)w.tmp-=dt;walkers=walkers.filter(w=>w.tmp===undefined||w.tmp>0);
 // cargo rocket launches (visual)
 if(!paused){const p=P();if(p.col&&PD().u)bldList().forEach(i=>{const g=p.grid[i];if(g.t!=='cargo'||g.dis>0||p.stock<.3)return;shipT[i]=(shipT[i]||Math.random()*3)-sdt;if(shipT[i]<=0){shipT[i]=4/LM[g.l];const[x,y]=tileXY(i);const land=(g.cn=(g.cn||0)+1)%3===0;rockets.push({pi:S.cur,x:x*TS+TS/2,y:TOP+y*TS+TS-8*U,t:0,dur:1.8,land});if(!land)spawn('smoke',x*TS+TS/2+U,TOP+y*TS+TS-6*U,3);else rockets[rockets.length-1].cb=()=>spawn('smoke',x*TS+TS/2+U,TOP+y*TS+TS-6*U,4);if(Math.random()<.3)sfx('whoosh')}})}
 if(!paused){const p=P();if(p.col)bldList().forEach(i=>{const g=p.grid[i];if(g.t!=='port'||g.dis>0)return;const key='p'+i;shipT[key]=(shipT[key]===undefined?2+Math.random()*4:shipT[key])-sdt;if(shipT[key]>0)return;const[x,y]=tileXY(i),land=(g.pn=(g.pn||0)+1)%2===0;shipT[key]=6/LM[g.l]+Math.random()*3;const bx=x*TS+7*U,by=TOP+y*TS+TS-10*U;rockets.push({pi:S.cur,x:bx,y:by,t:0,dur:land?2.4:2,land,big:1,cb:land?()=>{spawn('steam',bx+U,by+2*U,6);for(let k=0;k<3;k++)walkers.push({k:'w',x:bx+(k-1)*3*U,y:by+9*U,tx:bx+(k-1)*12*U,ty:by+14*U,wait:k*.4,ph:k,c:SUITS[k*2%SUITS.length],sp:6*U,tmp:6});if(Math.random()<.4)sfx('good')}:null});if(!land){spawn('steam',bx+U,by+6*U,5);if(Math.random()<.3)sfx('whoosh')}})}
 for(const m of meteors)m.t+=dt;const done=meteors.filter(m=>m.t>=m.dur);meteors=meteors.filter(m=>m.t<m.dur);for(const m of done){spawn('fire',m.x1,m.y1,22);spawn('stone',m.x1,m.y1,12);booms.push({x:m.x1,y:m.y1,t:6,pi:S.cur});shakeT=.35;sfx('boom');m.cb&&m.cb()}
 for(const b of booms)b.t-=dt;booms=booms.filter(b=>b.t>0);if(shakeT>0)shakeT=Math.max(0,shakeT-dt);
 drawWorld();
 document.getElementById('clock').textContent=nightAmt()>.3?'Night':'Day';
 wc.style.cursor=drag&&drag.moved?'grabbing':(sel||moving!==null)?'crosshair':'grab';
 updateModeHint()}
document.getElementById('zIn').onclick=()=>zoomBy(1);
document.getElementById('zOut').onclick=()=>zoomBy(-1);
document.getElementById('zFit').innerHTML=ic('target');
document.getElementById('zFit').onclick=()=>resetView();

// ================= HELPERS =================
const $=id=>document.getElementById(id);
const fmt=n=>{n=Math.floor(n);const a=Math.abs(n);return a>=1e6?(n/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e4?(n/1e3).toFixed(a>=1e5?0:1)+'k':n.toLocaleString('en-US')};
const rate=n=>{const a=Math.abs(n),s=n>=0?'+':'-';return s+(a<10?a.toFixed(1):fmt(a))+'/s'};
const costHtml=c=>Object.entries(c).map(([k,v])=>`<span>${ic(k)}${fmt(v)}</span>`).join('');
const canPay=c=>Object.entries(c).every(([k,v])=>S[k]>=v);
const pay=c=>Object.entries(c).forEach(([k,v])=>S[k]-=v);
// rising cost: each extra building of a type costs 6% more (3% for homes, Solar Arrays, Market Stalls); wonders don't
const RISE={hab:.03,solar:.03,stall:.03},RISE_DEF=.06;
function costOf(t,pi=S.cur){const d=B[t],n=count(t),f=d.wonder?1:1+(RISE[t]??RISE_DEF)*n,o={};for(const k in d.cost)o[k]=Math.ceil(d.cost[k]*f*(k==='mi'&&pi===6?.8:1));return o}   // Ceres: low gravity, -20% minerals
// colonists need 10% more food and oxygen per stage
const needMul=()=>1+.1*S.stage;
// credit income (buildings and colonist taxes) is 25% lower through Star City (chapters 1-3), so credits don't pile up early
const crMul=()=>S.stage<4?.75:1;
// happiness: 55 + building bonus (fades as the colony grows) - unemployment - energy shortage - food/oxygen shortage
// - crowding (full housing: only when nothing else is wrong). One place for the tick and the Happiness window.
// joblessness weighs in as the colony grows: none for the first 10 colonists, full from 40 (the Colony stage), so a new Outpost with no jobs yet starts OK, not in Unrest (Boss, 17 Dec 2026)
function hapTerms(c,r,short){const un=c.jobs<S.pop?(S.pop-c.jobs)/Math.max(1,S.pop):0,bonus=c.hapB*(30/(30+S.pop*.03)),u=un*25*Math.max(0,Math.min(1,(S.pop-10)/30)),p=r<1?15:0,sh=short?30:0,
  cw=c.cap>0&&S.pop>c.cap*.98&&un<.02&&!p&&!sh?5:0;return{bonus,un,u,p,sh,cw,target:Math.max(0,Math.min(100,55+bonus-u-p-sh-cw))}}
const upCost=(d,l)=>{const o={};for(const k in d.cost)if(k==='cr'||k==='mi')o[k]=Math.round(d.cost[k]*1.6*l);if(d.upq){o.lq=d.upq*l;if(l>=2)o.glass=Math.round(d.upq/2)}return o};
function toast(h){const d=document.createElement('div');d.className='toast';d.innerHTML=h;$('toast').appendChild(d);while($('toast').children.length>2)$('toast').firstChild.remove();setTimeout(()=>d.remove(),2900)}
// Click guard: a tap on the map opens a window on pointerup, and the browser then delivers that same tap's click into
// the window (it pressed Upgrade). Clicks inside #modal in the first 450 ms after it opens are ignored.
let modalAt=-1e9;
function modal(h){$('mbox').innerHTML=h;$('modal').style.display='flex';modalAt=performance.now()}
$('modal').addEventListener('click',e=>{if(performance.now()-modalAt<450){e.stopImmediatePropagation();e.preventDefault()}},true);
function closeModal(){$('modal').style.display='none';openIdx=null}
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});

// ================= SIMULATION =================
function calc(){
 let cap=0,jobs=0,enP=0,enC=0,hapB=0;
 each((g,pi)=>{if(g.dis>0)return;const d=B[g.t],m=LM[g.l];
  cap+=(d.cap||0)*m*(pi===5?1.2:1)*capBoost()*(g._adj||1);jobs+=(d.jobs||0)*Math.ceil(m);
  if(d.en>0){let k=d.en*m*enMod(pi)*(g._xm||1);if(g.t==='solar')k*=pmod(pi,'solar')*(S.flare>0?.5:1)*(S.dust>0&&pi===1?0:1);enP+=k}
  else if(d.en<0)enC+=-d.en*m;
  hapB+=(d.hap||0)*(d.hap>0?m:1)});
 if(S.pl[5].col)hapB+=10+(trait(5,'kind')?5:0);hapB+=hapBoost();
 return{cap,jobs,enP,enC,hapB};
}
function tick(dt){
 const c=calc();S._c=c;
 const w=c.jobs?Math.min(1,S.pop/c.jobs):1,r=c.enC?Math.min(1,c.enP/c.enC):1;
 const R={cr:0,mi:0,fo:0,ox:0,rs:0,lq:0,rm:0,ice:0,mag:0,he:0,bio:0,grav:0,sulf:0,shd:0};
 mineTick(dt,w,r);                                                            // js/v35.js: deposits, extractors, beams, feeding
 each((g,pi)=>{if(g.dis>0)return;const d=B[g.t];if(!d.p)return;
  for(const k in d.p)if(d.p[k]<0&&S[k]<1)return;
  const m=LM[g.l]*w*(d.en<0?r:1)*pmod(pi,g.t)*prodBoost()*(g._fed?FED_BONUS:1)*(g._slow?.5:1)*(g._xm||1)*(g._adj||1);
  for(const k in d.p){const v=d.p[k];if(v<0){R[k]+=v*LM[g.l];continue}const q=v*m*kmod(pi,k)*dt*(k==='cr'?crMul():1);if(UNI.includes(k))S.pl[pi].stock+=q;else R[k]+=q/dt}});
 // shipping: Cargo Ports move what is in a planet's Storages home (js/v35.js)
 shipCrystals(R,dt);
 R.ox-=S.pop*.04*needMul();R.fo-=S.pop*.04*needMul();R.cr+=S.pop*.03*(S.hap/60)*crMul();
 for(const k in R)S[k]+=R[k]*dt;
 const store=200+S.pop*3;S.fo=Math.min(S.fo,store);S.ox=Math.min(S.ox,store);
 const short=S.fo<=0||S.ox<=0;for(const k of['fo','ox','mi','rm','ice','mag','he','bio','grav','sulf'])S[k]=Math.max(0,S[k]);
 const tg=hapTerms(c,r,short).target;
 S.hap+=(tg-S.hap)*Math.min(1,dt*.15);
 if(short)S.pop-=S.pop*.02*dt;
 else if(S.pop<c.cap&&S.hap>=35)S.pop+=(.2+S.pop*.009)*(S.hap/70)*dt;
 else if(S.pop>c.cap)S.pop-=(S.pop-c.cap)*.1*dt;
 S.pop=Math.max(1,Math.min(S.pop,Math.max(c.cap,1)));
 S.rates=R;S._r=r;S._short=short;
 each(g=>{if(g.dis>0){g.dis-=dt;if(g.dis<0)g.dis=0}});
 if(S.flare>0)S.flare-=dt;if(S.dust>0)S.dust-=dt;
 S.t+=dt;
 if(S.won){S.infl+=influenceRate(R)*dt}
}

// ================= EVENTS =================
function pickB(pi){const arr=[];each((g,p,i)=>{if((pi===undefined||p===pi)&&!B[g.t].wonder)arr.push({g,p,i})});return arr.length?arr[Math.floor(Math.random()*arr.length)]:null}
function alarmFx(){sfx('alarm');vibe([80,60,80]);$('gridwrap').classList.add('alarm');setTimeout(()=>$('gridwrap').classList.remove('alarm'),1900)}
function meteorAt(pi,i,cb){if(pi!==S.cur){cb&&cb();return}const[x,y]=tileXY(i),tx=x*TS+TS/2,ty=TOP+y*TS+TS/2;meteors.push({x0:tx-70*U,y0:ty-110*U,x1:tx,y1:ty,t:0,dur:1.1,cb})}
const EVENTS=[
 {w:3,f:()=>{const o=pickB();if(!o)return 0;sfx('alarm');meteorAt(o.p,o.i,()=>{o.g.dis=40;$('gridwrap').classList.add('alarm');setTimeout(()=>$('gridwrap').classList.remove('alarm'),1900);vibe([80,60,80])});toast(`<b>Meteor strike${o.p!==S.cur?' on '+PLANETS[o.p].n:''}!</b><br>${B[o.g.t].n} is offline for 40s`);return 1}},
 {w:2,f:()=>{S.flare=30;sfx('alarm');toast('<b>Solar flare!</b><br>Solar output halved for 30s');return 1}},
 {w:2,f:()=>{const cost=Math.round(100+S.pop*.8),gain=Math.round(40+S.pop*.25);sfx('good');
  modal(`<h2>${ic('rocket')} Space Merchant</h2><p>A trader offers <b>${fmt(gain)} minerals</b> for <b>${fmt(cost)} credits</b>.</p><div class="row2"><button class="btn g" id="eA">Trade</button><button class="btn" data-close>No thanks</button></div>`);
  $('eA').onclick=()=>{if(S.cr>=cost){S.cr-=cost;S.mi+=gain;sfx('coin');toast('Deal done!')}else{sfx('err');toast('Not enough credits')}closeModal()};return 1}},
 {w:2,f:()=>{const c=S._c||calc(),add=Math.max(0,Math.min(Math.round(S.pop*.1+3),c.cap-S.pop));if(add<2)return 0;S.pop+=add;sfx('good');toast(`<b>Refugee ship arrived!</b><br>+${add} colonists`);return 1}},
 {w:2,f:()=>{S.hap=Math.min(100,S.hap+15);sfx('good');toast('<b>Starlight Festival!</b><br>Happiness boosted');return 1}},
 {w:2,f:()=>{const c=Math.round(80+S.pop*.5);S.cr+=c;S.fo+=40;sfx('coin');toast(`<b>Supply drop!</b><br>+${fmt(c)} credits, +40 food`);return 1}},
 {w:1,f:()=>{if(S.stage<1)return 0;const r=Math.round(10+S.rs*.08);S.rs+=r;sfx('good');toast(`<b>Friendly aliens visit!</b><br>+${fmt(r)} research`);return 1}},
 {w:1,f:()=>{if(S.ox<30)return 0;S.ox*=.6;sfx('alarm');toast('<b>Oxygen leak!</b><br>Lost 40% of stored oxygen');return 1}},
 {w:2,f:()=>{if(!S.pl[1].col||trait(1,'stable'))return 0;S.dust=35;alarmFx();toast('<b>Dust storm on Mars!</b><br>Martian solar arrays offline for 35s');return 1}},
 {w:1,f:()=>{if(!S.pl[2].col||countOn(2)<2)return 0;for(let k=0;k<2;k++){const o=pickB(2);if(o)o.g.dis=30}alarmFx();toast('<b>Icequake on Europa!</b><br>2 buildings offline for 30s');return 1}},
 {w:2,f:()=>{if(!S.pl[3].col||countOn(3)<1)return 0;const o=pickB(3);if(!o)return 0;o.g.dis=30;if(S.cur===3){const[x,y]=tileXY(o.i);spawn('fire',x*TS+TS/2,TOP+y*TS+TS/2,20)}alarmFx();toast(`<b>Eruption on Io!</b><br>${B[o.g.t].n} is offline for 30s`);return 1}},
 {w:2,f:()=>{if(S.stage<3)return 0;const fee=Math.round(S.cr*.1);alarmFx();
  modal(`<h2>${ic('fire')} Space Pirates!</h2><p>Raiders demand <b>${fmt(fee)} credits</b>. Refuse, and they'll knock out a building for 60s.</p><div class="row2"><button class="btn" id="eP">Pay</button><button class="btn red" id="eR">Refuse</button></div>`);
  $('eP').onclick=()=>{S.cr-=fee;sfx('coin');toast('The pirates leave.');closeModal()};
  $('eR').onclick=()=>{const o=pickB();closeModal();if(o){meteorAt(o.p,o.i,()=>{o.g.dis=60});toast(`They hit your ${B[o.g.t].n}!`)}sfx('alarm')};return 1}}
];
function randomEvent(){
 if($('modal').style.display==='flex'){S.nextEv=S.t+15;return}
 const tot=EVENTS.reduce((a,e)=>a+e.w,0);
 for(let k=0;k<6;k++){let x=Math.random()*tot;for(const e of EVENTS){x-=e.w;if(x<=0){if(e.f()){S.nextEv=S.t+75+Math.random()*60;return}break}}}
 S.nextEv=S.t+30;
}

// ================= GOALS =================
const anyL=l=>{let n=0;each(g=>{if(g.l>=l)n++});return n};
const GOALS=[
 ['Build an O2 Generator and a Hydro Farm',()=>count('oxy')&&count('farm'),{cr:120}],
 ['Build a Crystal Extractor on a deposit',()=>count('ext'),{cr:100}],
 ['Build a Storage near your Extractor',()=>count('store'),{cr:60,mi:10}],
 ['Link your first beam',()=>S.beams.length>0,{cr:120,mi:15}],
 ['Have 3 Habitat Pods',()=>count('hab')>=3,{cr:100}],
 ['Reach 25 colonists',()=>S.pop>=25,{cr:150}],
 ['Build an Asteroid Mine',()=>count('mine'),{cr:100,mi:15}],
 ['Reach the Colony stage',()=>S.stage>=1,{cr:250}],
 ['Build a Research Lab',()=>count('lab'),{cr:150,mi:20}],
 ['Build a Core Drill',()=>count('drill'),{cr:250}],
 ['Expand Luna to 8×8',()=>(S.pl[0].core!==undefined?S.pl[0].core:S.pl[0].size)>=8,{cr:250}],
 ['Build a Bio Dome Park',()=>count('park'),{cr:150}],
 ['Upgrade any building to level 2',()=>anyL(2),{cr:250,mi:30}],
 ['Have 3 beams running',()=>{reindex();return S.beams.filter(b=>!beamProblem(b)).length>=3},{cr:300,mi:30}],
 ['Reach the Settlement stage',()=>S.stage>=2,{cr:500,mi:60}],
 ['Build a Fusion Reactor',()=>count('reactor'),{cr:400}],
 ['Scan Mars',()=>!!S.pl[1].scan,{rs:20}],
 ['Colonize Mars',()=>S.pl[1].col,{cr:800,mi:100}],
 ['Build a Rare Metal Drill on Mars',()=>count('rmx'),{cr:500}],
 ['Build a Cargo Port on Mars',()=>countOn(1,'cargo'),{cr:600}],
 ['Ship home 40 Rare Metals',()=>S.rm>=40,{mi:300}],
 ['Build a Nano Factory',()=>count('factory'),{cr:400,mi:60}],
 ['Reach 70% happiness',()=>S.hap>=70,{cr:800}],
 ['Reach the Star City stage',()=>S.stage>=3,{cr:1500,mi:200}],
 ['Build an Arcology',()=>count('arc'),{cr:1000}],
 ['Build a Spaceport',()=>count('port'),{cr:1200,mi:250}],
 ['Colonize Europa',()=>S.pl[2].col,{cr:4000,mi:500}],
 ['Build an Ice Harvester and a Cargo Port on Europa',()=>countOn(2,'ice')&&countOn(2,'cargo'),{cr:2500}],
 ['Build a Star Academy',()=>count('uni'),{cr:1500}],
 ['Build an Asteroid Harvester',()=>count('harv'),{cr:1500}],
 ['Reach the Metropolis stage',()=>S.stage>=4,{cr:8000,mi:1000}],
 ['Build a Sky Spire',()=>count('spire'),{cr:4000}],
 ['Colonize Io',()=>S.pl[3].col,{cr:8000,mi:1000}],
 ['Build a Magma Tap and a Cargo Port on Io',()=>countOn(3,'magx')&&countOn(3,'cargo'),{cr:6000}],
 ['Build a Galactic Exchange',()=>count('gex'),{cr:6000}],
 ['Build a Quantum Institute',()=>count('qins'),{cr:6000}],
 ['Colonize Titan',()=>S.pl[4].col,{cr:15000,mi:2000}],
 ['Build a He-3 Extractor and a Cargo Port on Titan',()=>countOn(4,'he3')&&countOn(4,'cargo'),{cr:10000}],
 ['Reach the Interplanetary stage',()=>S.stage>=5,{cr:25000,mi:4000}],
 ['Colonize Gaia',()=>S.pl[5].col,{cr:30000,mi:5000}],
 ['Build a Spore Garden and a Cargo Port on Gaia',()=>countOn(5,'biox')&&countOn(5,'cargo'),{cr:20000}],
 ['Build an Orbital Ring',()=>count('ring'),{cr:20000}],
 ['Build an Antimatter Plant',()=>count('anti'),{cr:20000}],
 ['Build the Dyson Ring',()=>count('dyson'),{cr:40000,mi:6000}],
 ['Upgrade 15 buildings to level 3',()=>anyL(3)>=15,{cr:40000,mi:6000}],
 ['Reach the Galactic Hub stage',()=>S.stage>=6,{cr:80000,mi:12000}],
 ['Build the Warp Gate',()=>count('gate'),{cr:100000}]
];
function checkProgress(){
 const nx=STAGES[S.stage+1];
 if(nx&&S.pop>=nx.pop&&S.rs>=nx.rs&&(!nx.pl||colonized()>=nx.pl)&&(!nx.parts||Object.entries(nx.parts).every(([k,v])=>S[k]>=v))){if(nx.parts)for(const k in nx.parts)S[k]-=nx.parts[k];S.stage++;sfx('stage');vibe([60,40,120]);
  const un=Object.keys(B).filter(k=>B[k].st===S.stage).map(k=>`<div>${img(k)}${B[k].n}</div>`).join('');
  const np=PLANETS.filter(p=>p.st===S.stage&&p.cost).map(p=>`<p><b>${p.n}</b> can now be scanned and colonized!</p>`).join('');
  if(typeof celebrateStage==='function')celebrateStage(S.stage);                 // the big stage-up moment (js/feel.js)
  else modal(`<h2>${ic('star')} ${STAGES[S.stage].n} reached!</h2><p>New buildings unlocked:</p><div class="stats">${un}</div>${np}<div class="row2"><button class="btn g" data-close>Awesome!</button></div>`);
  renderPlanets();renderBuild();
 }
 const m=GOALS[S.mis];
 if(m&&m[1]()){for(const k in m[2])S[k]+=m[2][k];S.mis++;sfx('goal');vibe(50);toast(`<b>Goal complete!</b><br>${m[0]}`)}
 rankCheck();
 if(!S.won&&(typeof gateIsOpen==='function'?gateIsOpen():count('gate'))){S.won=true;sfx('stage');if(typeof gateOpened==='function'){gateOpened();return}
  setTimeout(()=>modal(`<h2>${img('gate')} The Warp Gate is open!</h2><p>Your civilization of <b>${fmt(S.pop)}</b> across ${colonized()} worlds has reached the stars after ${Math.floor(S.t/60)} minutes of game time.</p><p>You can keep building as long as you like.</p><div class="row2"><button class="btn g" data-close>Keep playing</button></div>`),800)}
}

