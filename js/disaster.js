// ================= STAR COLONY 3.5: disasters with counterplay (Stage 3) =================
// Every disaster is announced first: a 20 s countdown banner and red tiles on the map, so players can move buildings
// away. Then it strikes:
//   meteor  Meteor shower (any planet): buildings on the red tiles are damaged
//   dust    Mars dust storm: Martian solar arrays stop for 35 s (no damage)
//   ice     Europa ice crack: buildings on a line of tiles are damaged
//   erupt   Io eruption: buildings around a lava vent are damaged, and some (rarely) destroyed, leaving ruins
// Damaged buildings stay offline until repaired; a ruin can be rebuilt at half the building's cost, at its old level.
// Both get the problem badge (js/problems.js) with the Repair / Rebuild button in the fix.
// A Shield Generator protects every building within 3 tiles from meteors and eruptions while it works.
// Never offline / in the "While you were away" catch-up (only the live game loop starts them), never before
// Star City (none in Outpost, Colony or Settlement), and never while a celebration is open (a running countdown waits).
const WARN=20,DZ_MIN_STAGE=3,SHIELD_R=3,ERUPT_RUIN=.25;
const DZ={meteor:{n:'Meteor shower',w:4,tip:'Buildings on the red tiles will be damaged. Move them away, or repair them after.'},
 dust:{n:'Dust storm',w:2,tip:'Solar arrays on Mars will stop for 35s. Make sure you have other power.'},
 ice:{n:'Ice crack',w:1.5,tip:'Buildings on the red tiles will go offline until repaired. Move them away.'},
 erupt:{n:'Eruption',w:1.5,tip:'Buildings near the vent will be damaged, and some may be destroyed. Move them away!'}};
const cheb=(a,b)=>{const[ax,ay]=tileXY(a),[bx,by]=tileXY(b);return Math.max(Math.abs(ax-bx),Math.abs(ay-by))};
const around=(pi,c,r)=>{const n=S.pl[pi].size,[cx,cy]=tileXY(c),L=[];for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(x>=0&&y>=0&&x<n&&y<n)L.push(y*MW+x);return L};
const shieldAt=(pi,i)=>S.pl[pi].grid.some((g,j)=>g&&g.t==='shield'&&g.dis<=0&&cheb(i,j)<=SHIELD_R);
const blds=pi=>{const L=[];S.pl[pi].grid.forEach((g,i)=>{if(g&&!B[g.t].wonder&&!g.ruin)L.push(i)});return L};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function dz35(s){if(s.dzN===undefined)s.dzN=0;return s}
const _newState41=newState;newState=function(){return dz35(_newState41())};
const _upgradeSave41=upgradeSave;upgradeSave=function(s){return dz35(_upgradeSave41(s))};
dz35(S);

// ---------- starting one: pick a kind that can happen now, and its zone ----------
function dzPlan(k){
 if(k==='meteor'){const pl=S.pl.map((p,pi)=>pi).filter(pi=>S.pl[pi].col&&blds(pi).length>=2);if(!pl.length)return null;
  const pi=pl.includes(S.cur)&&Math.random()<.6?S.cur:rnd(pl),c=rnd(blds(pi));return{pi,c,tiles:around(pi,c,1)}}
 if(k==='dust'){if(!S.pl[1].col||trait(1,'stable')||S.dust>0)return null;return{pi:1,c:null,tiles:[]}}
 if(k==='ice'){if(!S.pl[2].col||blds(2).length<2)return null;const c=rnd(blds(2)),[x,y]=tileXY(c),n=S.pl[2].size,h=Math.random()<.5,L=[];
  for(let d=-1;d<=1;d++){const X=h?x+d:x,Y=h?y:y+d;if(X>=0&&Y>=0&&X<n&&Y<n)L.push(Y*MW+X)}return{pi:2,c,tiles:L}}
 if(k==='erupt'){if(!S.pl[3].col)return null;const n=S.pl[3].size,vents=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*MW+x;if(isVent(3,i)&&around(3,i,1).some(j=>{const g=S.pl[3].grid[j];return g&&!B[g.t].wonder&&!g.ruin}))vents.push(i)}
  if(!vents.length)return null;const c=rnd(vents);return{pi:3,c,tiles:around(3,c,1)}}
 return null}
function disasterStart(force){if(S._dz)return 0;if(!force&&(S.stage<DZ_MIN_STAGE||(typeof celeb!=='undefined'&&celeb)))return 0;
 const ks=force?[force]:Object.keys(DZ);let tot=ks.reduce((a,k)=>a+DZ[k].w,0);
 for(let n=0;n<6;n++){let x=Math.random()*tot,k=ks[0];for(const q of ks){x-=DZ[q].w;if(x<=0){k=q;break}}const pl=dzPlan(k);
  if(pl){S._dz=Object.assign({k,at:S.t+WARN},pl);sfx('alarm');vibe([60,40,60]);dzBanner();return 1}}
 return 0}
// the old one-off meteor / dust / icequake / eruption events become warned disasters
for(let j=EVENTS.length-1;j>=0;j--)if(/Meteor strike|Dust storm|Icequake|Eruption on Io/.test(EVENTS[j].f.toString()))EVENTS.splice(j,1);
EVENTS.push({w:6,f:()=>disasterStart()});

// ---------- the strike ----------
function hurt(g,k){g.dmg=1;g.hit=k;g.dis=Math.max(g.dis,1)}
function disasterStrike(){const z=S._dz;S._dz=null;if(!z)return;const p=S.pl[z.pi],here=z.pi===S.cur,at=i=>{const[x,y]=tileXY(i);return[x*TS+TS/2,TOP+y*TS+TS/2]};
 let dmg=0,ruins=0,safe=0;S.dzN=(S.dzN||0)+1;alarmFx();
 if(z.k==='dust'){S.dust=35;toast(`<b>Dust storm on Mars!</b><br>Martian solar arrays stop for 35s`);dzBanner();return}
 z.tiles.forEach((i,n)=>{const g=p.grid[i];
  if(here&&z.k==='meteor')setTimeout(()=>meteorAt(z.pi,i,()=>{const[x,y]=at(i);spawn(g&&shieldAt(z.pi,i)?'spark':'stone',x,y,8)}),n*120);
  if(here&&z.k==='erupt'){const[x,y]=at(i);spawn('fire',x,y,i===z.c?26:8)}
  if(here&&z.k==='ice'){const[x,y]=at(i);spawn('steam',x,y,6);spawn('stone',x,y,4)}
  if(!g||B[g.t].wonder||g.ruin)return;
  if(z.k!=='ice'&&shieldAt(z.pi,i)){safe++;return}
  if(z.k==='erupt'&&Math.random()<ERUPT_RUIN){g.ruin=1;g.dmg=0;g.hit='erupt';g.dis=Math.max(g.dis,1);ruins++}else{hurt(g,z.k);dmg++}});
 const where=PLANETS[z.pi].n,parts=[];if(dmg)parts.push(`${dmg} building${dmg>1?'s':''} damaged`);if(ruins)parts.push(`${ruins} destroyed (ruins)`);if(safe)parts.push(`${safe} saved by shields`);
 const msg=`<b>${DZ[z.k].n} on ${where}!</b><br>${parts.join(' · ')||'No buildings were hit'}${dmg||ruins?'<br><span style="font-size:12px">Tap the badges to repair</span>':''}`;
 if(here&&z.k==='meteor')setTimeout(()=>toast(msg),z.tiles.length*120+1300);else toast(msg);   // on screen: after the meteors have landed, so it doesn't cover them
 if(dmg)S._after={pi:z.pi,c:z.c,k:z.k};
 if(typeof probScan==='function')probScan();renderRes();save();dzBanner()}

// damaged buildings and ruins stay offline; the countdown waits while a celebration is open
const _tick41=tick;
tick=function(dt){each(g=>{if(g.dmg||g.ruin)g.dis=Math.max(g.dis,1)});
 if(S._dz){if(typeof celeb!=='undefined'&&celeb)S._dz.at+=dt;else if(S.t+dt>=S._dz.at){_tick41(dt);disasterStrike();return}}
 _tick41(dt)};

// ---------- repair and rebuild ----------
function repairCost(g){const o={cr:Math.max(15,Math.round((B[g.t].cost.cr||0)*.25*g.l))};if(g.l>=2&&S.stage>=3)o.circ=g.l-1;return o}
function rebuildCost(g){const o={};for(const k in B[g.t].cost)o[k]=Math.ceil(B[g.t].cost[k]*.5);return o}
const costTxt=c=>Object.entries(c).map(([k,v])=>`<span class="${S[k]>=v?'':'neg'}">${ic(k)}${fmt(v)}</span>`).join(' ');
function fixBuilding(i,pi=S.cur,quiet){const g=S.pl[pi].grid[i];if(!g||!(g.dmg||g.ruin))return false;const c=g.ruin?rebuildCost(g):repairCost(g);
 if(!canPay(c)){if(!quiet){sfx('err');toast('Not enough resources')}return false}pay(c);const rb=!!g.ruin;g.dmg=0;g.ruin=0;g.hit=0;g.dis=0;
 if(pi===S.cur){const[x,y]=tileXY(i);spawn('spark',x*TS+TS/2,TOP+y*TS+8*U,12);popAt[pi+':'+i]=wt}
 if(quiet)return true;sfx('up');vibe(30);toast(rb?`<b>${B[g.t].n} rebuilt</b> (level ${g.l})`:`<b>${B[g.t].n} repaired</b>`);if(typeof probScan==='function')probScan();renderRes();save();return true}
// Repair all: every damaged building on a planet that can be paid for, cheapest first
const damagedOn=pi=>{const L=[];S.pl[pi].grid.forEach((g,i)=>{if(g&&g.dmg)L.push({i,c:repairCost(g)})});return L.sort((a,b)=>(a.c.cr||0)-(b.c.cr||0))};
const sumCost=L=>{const o={};for(const e of L)for(const k in e.c)o[k]=(o[k]||0)+e.c[k];return o};
function repairAll(pi=S.cur){const L=damagedOn(pi);let n=0;for(const e of L)if(fixBuilding(e.i,pi,true))n++;
 if(!n){sfx('err');toast('Not enough resources to repair any');return 0}
 sfx('up');vibe(30);toast(n===L.length?`<b>Repaired all ${n} buildings</b>`:`<b>Repaired ${n} of ${L.length}</b><br><span style="font-size:12px">Not enough resources for the rest</span>`);
 if(typeof probScan==='function')probScan();renderRes();save();dzBanner();return n}
// the problem badges and their fixes (js/problems.js)
// dmg: a 9x9 wrench with a round open head (a 7x7 slash read as a "7"; Boss, 17 Dec 2026) (Boss, 17 Dec 2026)
Object.assign(GLY,{dmg:['.....##..','....#..#.','....#.#..','....##.#.','...#+##..','..#+#....','.#+#.....','#+#......','##.......'],
 ruin:['.......','...#...','..#+#..','.#.##..','.###+#.','#+#####','#######']});
Object.assign(PCOL,{dmg:['#fb7185','#ffe4e6'],ruin:['#a8a29e','#f5f5f4']});
const HIT={meteor:'meteors',ice:'an icequake',erupt:'an eruption'};
// a damaged building shows it: dark cracks over the sprite, grey smoke rising from the roof, now and then a spark (under the badges)
function drawDamage(pi){const p=S.pl[pi];for(const i of bldList()){const g=p.grid[i];if(!g||!g.dmg||g.ruin)continue;const sp=SPR[g.t];if(!sp)continue;const[x,y]=tileXY(i),X=x*TS,b=TOP+y*TS+TS,top=b-sp.height,h=sp.height,n=g.id||i;
 for(let c=0;c<2;c++){let cx=X+8*U+((n*7+c*9)%12)*U,cy=Math.max(top,b-h*.75)+c*5*U;for(let k=0;k<4;k++){const dx=(k%2?1:-1)*U;R_(Math.round(cx),Math.round(cy),U,U,'rgba(25,14,16,.9)');R_(Math.round(cx+dx),Math.round(cy+U),U,U,'rgba(25,14,16,.9)');cx+=dx;cy+=2*U}}
 for(let q=0;q<3;q++){const t=((wt*.6+q/3+(n%7)/7)%1),sx=X+TS/2+Math.sin(t*6+n)*3*U-2*U,sy=top+2*U-t*14*U,a=(1-t)*.7,z=Math.round((3+t*4)*U);R_(Math.round(sx),Math.round(sy),z,z,`rgba(70,70,82,${a.toFixed(3)})`)}
 if(Math.sin(wt*9+n)>.93)R_(X+((n*5)%20+6)*U,Math.round(top+h*.5),U,U,'#ffd447')}}
const _drawV41d=drawV35;drawV35=function(pi){if(pi===S.cur||pi===undefined)drawDamage(S.cur);_drawV41d(pi)};
const _probText41=probText;
probText=function(g,i){if(g._prob==='dmg')return[`Damaged by ${HIT[g.hit]||'a disaster'}: needs repair`,'It is offline (cracked and smoking) until you repair it. Repair brings it straight back.'];
 if(g._prob==='ruin')return[`Ruins of a ${B[g.t].n}`,`Destroyed by ${HIT[g.hit]||'a disaster'}. Rebuild it at level ${g.l} for half its cost, or clear the tile.`];
 return _probText41(g,i)};
const _probFixHtml41=probFixHtml;
probFixHtml=function(g,i){if(g._prob!=='dmg'&&g._prob!=='ruin')return _probFixHtml41(g,i);const t=probText(g,i),r=g._prob==='ruin',c=r?rebuildCost(g):repairCost(g);
 return`<div class="prob prob-${g._prob}"><b>${t[0]}</b><span>${t[1]}</span><div class="row2"><button class="btn g${canPay(c)?'':' dim'}" data-pfixb="${i}">${ic('gear')}${r?'Rebuild':'Repair'} · ${costTxt(c)}</button></div>${!r&&damagedOn(S.cur).length>1?`<div class="row2"><button class="btn" data-rall="1">${ic('gear')}Repair all ${damagedOn(S.cur).length} · ${costTxt(sumCost(damagedOn(S.cur)))}</button></div>`:''}</div>`};
const _probBind41=probBind;
probBind=function(){_probBind41();document.querySelectorAll('[data-rall]').forEach(b=>b.onclick=()=>{if(repairAll(S.cur))closeModal()});document.querySelectorAll('[data-pfixb]').forEach(b=>b.onclick=()=>{if(fixBuilding(+b.dataset.pfixb))closeModal()})};
// a ruin opens its explanation instead of the building window; its second button clears the tile
const _probWindow41=probWindow;
probWindow=function(id){_probWindow41(id);const e=IX[id];if(!e||!e.g.ruin)return;const b=$('pOpen');if(!b)return;b.textContent='Clear ruin';b.className='btn red';
 b.onclick=()=>{if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Tap again to clear';return}S.pl[e.pi].grid[e.i]=null;const[x,y]=tileXY(e.i);spawn('stone',x*TS+TS/2,TOP+y*TS+10*U,8);sfx('del');closeModal();wKey='';reindex();renderRes();save()}};
const _openTile41=openTile;
openTile=function(i){const g=P().grid[i];if(g&&g.ruin){openIdx=null;reindex();if(typeof probScan==='function')probScan();probWindow(g.id);return}_openTile41(i)};

// ---------- the ruin: a broken, darker stump of the building's own sprite ----------
const RUIN={};
function ruinOf(t){if(RUIN[t])return RUIN[t];const s=SPR[t],h=Math.min(s.height,20),c=document.createElement('canvas');c.width=32;c.height=h;const x=c.getContext('2d');
 x.drawImage(s,0,s.height-h,32,h,0,0,32,h);let seed=t.length*31;const rn=()=>(seed=(seed*9301+49297)%233280)/233280;
 for(let X=0;X<32;X++)x.clearRect(X,0,1,Math.floor(2+rn()*9+(X%7<3?3:0)));          // jagged broken top
 x.globalCompositeOperation='source-atop';x.fillStyle='rgba(28,18,16,.5)';x.fillRect(0,0,32,h);
 for(let k=0;k<6;k++){x.fillStyle='rgba(10,6,6,.55)';x.fillRect(Math.floor(rn()*28),Math.floor(4+rn()*(h-8)),3+Math.floor(rn()*3),2)}   // scorch marks
 x.globalCompositeOperation='source-over';
 for(let k=0;k<9;k++){const X=Math.floor(rn()*29),Y=h-2-Math.floor(rn()*4);x.fillStyle=rn()<.5?'#5a5550':'#7a746c';x.fillRect(X,Y,2+Math.floor(rn()*2),2);x.fillStyle='#9a948a';x.fillRect(X,Y,1,1)}   // rubble
 return RUIN[t]=c}
const _drawBuilding41=drawBuilding;
drawBuilding=function(g,i,ghost){if(!g.ruin)return _drawBuilding41(g,i,ghost);const[tx,ty]=tileXY(i),sp=ruinOf(g.t),base=TOP+ty*TS+TS;
 R_(tx*TS+3*U,base-2*U,14*U,2*U,'rgba(0,0,0,.24)');wx.drawImage(sp,tx*TS,base-sp.height)};

// ---------- on the map: the red zone, shield ranges, dust ----------
function tileBox(i,c,a,edge){const[x,y]=tileXY(i),X=x*TS,Y=TOP+y*TS;wx.globalAlpha=a;R_(X,Y,TS,TS,c);wx.globalAlpha=Math.min(1,a*3);if(edge){R_(X,Y,TS,1,c);R_(X,Y+TS-1,TS,1,c);R_(X,Y,1,TS,c);R_(X+TS-1,Y,1,TS,c)}wx.globalAlpha=1}
function shieldRange(pi,c){const n=S.pl[pi].size,[cx,cy]=tileXY(c),x0=Math.max(0,cx-SHIELD_R),y0=Math.max(0,cy-SHIELD_R),x1=Math.min(n-1,cx+SHIELD_R),y1=Math.min(n-1,cy+SHIELD_R);
 const X=x0*TS,Y=TOP+y0*TS,W=(x1-x0+1)*TS,H=(y1-y0+1)*TS,a=.1+.05*Math.sin(wt*3);wx.globalAlpha=a;R_(X,Y,W,H,'#5fe0ff');wx.globalAlpha=.7;
 for(let x=X;x<X+W;x+=4){R_(x,Y,2,1,'#5fe0ff');R_(x,Y+H-1,2,1,'#5fe0ff')}for(let y=Y;y<Y+H;y+=4){R_(X,y,1,2,'#5fe0ff');R_(X+W-1,y,1,2,'#5fe0ff')}wx.globalAlpha=1}
const _drawV41=drawV35;
drawV35=function(pi){const z=S._dz,p=S.pl[pi];
 if(pi===1&&S.dust>0){wx.globalAlpha=.16;R_(0,TOP,p.size*TS,p.size*TS,'#c9874a');wx.globalAlpha=1;for(let k=0;k<40;k++){const x=((k*97+wt*60*(1+k%3))%(p.size*TS)),y=TOP+((k*53)%(p.size*TS));R_(Math.floor(x),Math.floor(y),2,1,'rgba(230,170,110,.6)')}}
 if(z&&z.pi===pi){const a=.2+.14*Math.sin(wt*8);z.tiles.forEach(i=>tileBox(i,'#ff3b3b',a,true));
  if(z.k==='meteor'||z.k==='erupt')p.grid.forEach((g,i)=>{if(g&&g.t==='shield'&&g.dis<=0)shieldRange(pi,i)})}
 if(sel==='shield'&&typeof hoverTile!=='undefined'&&hoverTile!==null&&!p.grid[hoverTile])shieldRange(pi,hoverTile);
 _drawV41(pi)};

// ---------- the countdown banner (tap: go and look) ----------
function dzBanner(){let b=$('dwarn');if(!b){b=document.createElement('div');b.id='dwarn';b.className='panel';$('gridwrap').appendChild(b);
  b.onclick=e=>{if(e.target.closest('[data-rall]')){repairAll(S._after.pi);return}if(e.target.closest('[data-dx]')){S._after=null;dzBanner();return}
   const z=S._dz||S._after;if(!z)return;if(z.pi!==S.cur){S.cur=z.pi;sel=null;moving=null;if(typeof exitLayout==='function')exitLayout(true);renderAll()}
   if(z.c!==null){const[x,y]=tileXY(z.c);view.cx=x*TS+TS/2;view.cy=TOP+y*TS+TS/2;clampView()}sfx('click')}}
 let z=S._dz;if(!z&&S._after&&!damagedOn(S._after.pi).length)S._after=null;
 if(!z&&S._after&&started){const a=S._after,L=damagedOn(a.pi),h=`${ic('gear')}<span><b>${L.length} building${L.length>1?'s':''} damaged on ${PLANETS[a.pi].n}</b><i>Offline until repaired. Tap a badge, or:</i></span><button class="btn g" data-rall="1">Repair all · ${costTxt(sumCost(L))}</button><button class="dx" data-dx="1">✕</button>`;
  b.classList.add('after');if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}b.style.display='flex';return}
 b.classList.remove('after');b.dataset.h='';
 if(!z||!started){b.style.display='none';return}const s=Math.max(0,Math.ceil(z.at-S.t)),sh=(z.k==='meteor'||z.k==='erupt')&&countOn(z.pi,'shield')?' Shield Generators protect 3 tiles around them.':'';
 b.innerHTML=`${ic('fire')}<span><b>${DZ[z.k].n} on ${PLANETS[z.pi].n} in ${s}s</b><i>${DZ[z.k].tip}${sh}</i></span>${z.pi!==S.cur||z.c!==null?'<em>Show</em>':''}`;b.style.display='flex'}
setInterval(dzBanner,250);

// ---------- the Shield Generator on the building card ----------
const _bcardNotes41=bcardNotes;
bcardNotes=function(t){const L=_bcardNotes41(t);if(t==='shield')L.push(`${ic('star')}Protects buildings within ${SHIELD_R} tiles from meteors and eruptions`);return L};

// ---------- guides: the first warning, the Shield Generator ----------
TUTS.disaster={n:'Disaster warnings',when:()=>!!S._dz,steps:[
 {text:'A disaster is coming! When the countdown ends, buildings on the <b>red tiles</b> are hit. Move them away now (tap one → Move), or repair them afterwards by tapping their badge.',at:()=>$('dwarn'),btn:'Got it'}]};
TUTS.shield={n:'Shield Generator',when:()=>S.stage>=B.shield.st&&count('shield')===0&&(S.dzN||0)>0,steps:[
 {text:'Protect your colony: tap <b>Shield Generator</b>.',at:()=>$q('.bb[data-t="shield"]'),done:()=>sel==='shield'||count('shield')>0},
 {text:'While it has power, it protects every building within 3 tiles from meteor showers and eruptions.',at:()=>null,btn:'Got it'}]};
window.__SC.dz={repairAll,damagedOn,disasterStart,disasterStrike,dzPlan,shieldAt,repairCost,rebuildCost,fixBuilding,ruinOf,get cur(){return S._dz}};
