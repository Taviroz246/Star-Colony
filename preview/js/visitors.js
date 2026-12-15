// ================= STAR COLONY 3.5: visitors, requests, reputation, specialists (Stage 5a) =================
// From the Colony stage a visitor (astronaut, trader, scientist or pilot) walks in from the map edge every few
// minutes of play, more often with good reputation. Tap them (or Goals) to hear the offer: a timed request ("have
// 300 Rare Metals in 8 min"), handed over automatically when the amount is in stock. Mini-games come in part b.
//   accept + deliver: reward (credits / research / minerals / parts, sometimes a timed boost or a specialist) + rep
//   decline: -2 reputation, -2 happiness       ignored until they leave (2 min): -1 reputation
//   fail (time runs out): -6 reputation, -5 happiness, and the trader's prices or the scientist's boosts suffer
// Reputation 0..100 (start 50) sets how often visitors come and how generous they are. Request timers only run while
// playing: they count down in tick(), which the away catch-up (offlineRun) does not use. None arrive during a
// celebration, a disaster warning, or while away. Trade Hub offers stay separate (js/auto.js).
const VK={astro:{n:'Astronaut',c:'#f2f6ff',acc:'#7dd3fc'},trader:{n:'Trader',c:'#ffd447',acc:'#a07a10'},sci:{n:'Scientist',c:'#c084fc',acc:'#f3e8ff'},pilot:{n:'Pilot',c:'#ff9f43',acc:'#5a2a10'}};
const VNAMES=['Vela','Orin','Mira','Kade','Juno','Tavi','Rhea','Nash','Lyra','Bo','Sol','Ivo','Zara','Pell','Ada','Rook'];
const SPEC={engineer:['Engineer','Buildings cost 5% less'],botanist:['Botanist','+5% food'],chemist:['Chemist','+5% oxygen'],geologist:['Geologist','+5% minerals'],
 professor:['Professor','+5% research'],merchant:['Merchant','+5% credits']};
const SPEC_K={botanist:'fo',chemist:'ox',geologist:'mi',professor:'rs',merchant:'cr'};
const SPEC_MAX=5,REQ_MAX=2,V_STAY=120,V_ST=1;
function vis35(s){for(const[k,v]of[['rep',50],['vis',null],['reqs',[]],['boosts',[]],['spec',[]],['vNext',0],['rid',0]])if(s[k]===undefined)s[k]=Array.isArray(v)?[]:v;return s}
const _newState47=newState;newState=function(){return vis35(_newState47())};
const _upgradeSave47=upgradeSave;upgradeSave=function(s){return vis35(_upgradeSave47(s))};
vis35(S);
const repMul=()=>.6+.8*S.rep/100;
const boostOn=k=>S.boosts.some(b=>b.k===k&&b.until>S.t);
const nice=v=>{const m=v<50?5:v<500?10:v<5000?50:500;return Math.max(m,Math.round(v/m)*m)};

// ---------- what a visitor can ask for, sized to what the colony actually makes ----------
function reqPick(kind){const R=S.rates||{},T=300+Math.floor(Math.random()*5)*60,L=[];
 const add=(k,rate)=>{if(rate>.05)L.push({k,rate})};
 add('mi',R.mi);add('fo',R.fo);add('ox',R.ox);if(S.stage>=1)add('rs',R.rs);
 for(const u of UNI){const pi=PLANETS.findIndex(p=>p.u===u);if(u!=='lq'&&pi>=0&&S.pl[pi].col)add(u,R[u]||0)}
 if(S.stage>=3&&typeof CRAFT!=='undefined'){const cr={};each((g,pi)=>{if(g.t==='refin'&&REFINE[PLANETS[pi].u])cr[REFINE[PLANETS[pi].u]]=(cr[REFINE[PLANETS[pi].u]]||0)+(g._craft||0);if(g.t==='fab')cr[g.rec||'circ']=(cr[g.rec||'circ']||0)+(g._craft||0)});for(const k in cr)if(cr[k]>.02)add(k,cr[k])}
 if(!L.length)return null;const pref={trader:['rm','ice','mag','he','bio','grav','sulf','mi'],sci:['rs','circ','cryo','glass'],pilot:['mi','hull','alloy','cer'],astro:['fo','ox','mi']}[kind];
 const fav=L.filter(o=>pref.includes(o.k)),pool=fav.length&&Math.random()<.7?fav:L,o=pool[Math.floor(Math.random()*pool.length)];
 const need=nice(Math.max(o.rate*T*.55,S[o.k]*.15+o.rate*T*.35));
 const val=need*({mi:1.5,fo:1,ox:1,rs:6}[o.k]||(typeof SELL!=='undefined'&&SELL[o.k])||12)*1.6*repMul();
 const rew={cr:nice(val)};if(kind==='sci')rew.rs=nice(need*.1+20);if(kind==='pilot')rew.mi=nice(val*.15);
 const r=Math.random();if(kind==='sci'&&r<.5&&!boostOn('norsb'))rew.boost='rs';else if(kind==='pilot'&&r<.4)rew.boost='prod';
 if(S.spec.length<SPEC_MAX&&S.rep>=60&&Math.random()<(kind==='astro'?.5:.2))rew.spec=Object.keys(SPEC).filter(q=>!S.spec.includes(q))[Math.floor(Math.random()*(6-S.spec.length))];
 if(S.rep>=75&&Math.random()<.25){rew.cr*=2;rew.rare=1}
 return{k:o.k,need,T,rew}}
const rewTxt=r=>[r.cr&&`${ic('cr')}${fmt(r.cr)}`,r.rs&&`${ic('rs')}${fmt(r.rs)}`,r.mi&&`${ic('mi')}${fmt(r.mi)}`,r.boost==='rs'&&`${ic('rs')}+25% research for 5 min`,r.boost==='prod'&&`${ic('star')}+15% production for 5 min`,
 r.spec&&`${ic('pop')}${SPEC[r.spec][0]} joins your colony (${SPEC[r.spec][1]})`,r.rare&&'★ Rare: double credits'].filter(Boolean).join(' · ');

// ---------- arrivals ----------
let vw=null;                                                              // the visitor on the map (transient)
function visArrive(force){if(S.vis||(!force&&(S.stage<V_ST||(typeof celeb!=='undefined'&&celeb)||S._dz)))return false;const ks=Object.keys(VK),kind=ks[Math.floor(Math.random()*ks.length)];
 const offer=(typeof gameOffer==='function'&&gameOffer(kind,force))||reqPick(kind);if(!offer){S.vNext=S.t+60;return false}
 S.vis={kind,name:VNAMES[Math.floor(Math.random()*VNAMES.length)],offer,until:S.t+V_STAY};vw=null;
 sfx('good');toast(`<b>A ${VK[kind].n.toLowerCase()} has arrived!</b><br><span style="font-size:12px">Tap them on the map, or open Goals.</span>`);renderBottom();save();return true}
function visLeave(why){if(!S.vis)return;if(why==='ignored'){S.rep=Math.max(0,S.rep-1);toast(`${VK[S.vis.kind].n} ${S.vis.name} left without an answer`)}
 S.vis=null;if(vw)vw.leaving=1;S.vNext=S.t+(300*(1.5-S.rep/100))*(.8+Math.random()*.4);renderBottom();save()}
function visAccept(){const v=S.vis;if(!v)return;if(S.reqs.length>=REQ_MAX){sfx('err');toast(`You already have ${REQ_MAX} requests. Finish one first.`);return}
 S.reqs.push({id:++S.rid,kind:v.kind,name:v.name,k:v.offer.k,need:v.offer.need,left:v.offer.T,T:v.offer.T,rew:v.offer.rew});sfx('click');toast(`<b>Request accepted</b><br>${fmt(v.offer.need)} ${RN[v.offer.k]} within ${mmss(v.offer.T)}`);visLeave('ok')}
function visDecline(){if(!S.vis)return;S.rep=Math.max(0,S.rep-2);S.hap=Math.max(0,S.hap-2);sfx('del');toast(`<b>${VK[S.vis.kind].n} ${S.vis.name} is disappointed</b><br>−2 reputation, −2 happiness`);visLeave('no')}
function visWindow(){const v=S.vis;if(!v)return;const o=v.offer,d=VK[v.kind];
 modal(`<h2>${ic('pop')}<span>${d.n} ${v.name}<br><span style="font-size:12px;color:#94A3B8;font-weight:600">Reputation ${Math.round(S.rep)} · leaves in ${mmss(Math.max(0,v.until-S.t))}</span></span></h2>
 <p>"Could your colony get me <b>${fmt(o.need)} ${RN[o.k]}</b> within <b>${mmss(o.T)}</b>? It's handed over as soon as you have it in stock."</p>
 <div class="xfx on vrew">${ic('star')}<span><b>Reward</b><br>${rewTxt(o.rew)} · +reputation</span></div>
 <p style="font-size:12px;color:#94A3B8">You have ${fmt(S[o.k])} ${RN[o.k]} now. Declining: −2 reputation, −2 happiness. Failing: −6 reputation, −5 happiness${v.kind==='trader'?', and Trade Hub prices drop 25% for 5 min':v.kind==='sci'?', and no research boosts for 10 min':''}.</p>
 <div class="row2"><button class="btn g" id="vY">Accept</button><button class="btn red" id="vN">Decline</button></div><div class="row2"><button class="btn" data-close>Later</button></div>`);
 $('vY').onclick=()=>{closeModal();visAccept()};$('vN').onclick=()=>{closeModal();visDecline()}}

// ---------- requests: hand-over, rewards, failure ----------
function reqDone(q){const r=q.rew;S[q.k]-=q.need;if(r.cr)S.cr+=r.cr;if(r.rs)S.rs+=r.rs;if(r.mi)S.mi+=r.mi;
 if(r.boost)S.boosts.push({k:r.boost,until:S.t+300});if(r.spec&&!S.spec.includes(r.spec)&&S.spec.length<SPEC_MAX)S.spec.push(r.spec);
 S.rep=Math.min(100,S.rep+(r.rare?6:4));if(typeof fanfare==='function')fanfare();vibe([30,40,30]);reqShow.push({q,until:performance.now()+2600,ok:1});
 toast(`<b>Request done for ${VK[q.kind].n} ${q.name}!</b><br>${rewTxt(r)} · +${r.rare?6:4} reputation`)}
function reqFail(q){S.rep=Math.max(0,S.rep-6);S.hap=Math.max(0,S.hap-5);if(q.kind==='trader')S.boosts.push({k:'hubpen',until:S.t+300});if(q.kind==='sci')S.boosts.push({k:'norsb',until:S.t+600});
 sfx('err');reqShow.push({q,until:performance.now()+2600,ok:0});
 toast(`<b>Request failed</b><br>${VK[q.kind].n} ${q.name} leaves unhappy: −6 reputation, −5 happiness${q.kind==='trader'?'<br>Trade Hub prices −25% for 5 min':q.kind==='sci'?'<br>No research boosts for 10 min':''}`)}
let reqShow=[];
// every tick (live play only): request timers, hand-overs, boosts, specialists, the visitor's stay, new arrivals
const _tick47=tick;
tick=function(dt){_tick47(dt);const R=S.rates||{};
 if(boostOn('rs')&&!boostOn('norsb')&&R.rs>0){S.rs+=R.rs*.25*dt;R.rs*=1.25}
 if(boostOn('prod'))for(const k of['cr','mi','fo','ox','rs'])if(R[k]>0){S[k]+=R[k]*.15*dt;R[k]*=1.15}
 for(const sp of S.spec){const k=SPEC_K[sp];if(k&&R[k]>0){S[k]+=R[k]*.05*dt;R[k]*=1.05}}
 S.boosts=S.boosts.filter(b=>b.until>S.t);
 for(const q of[...S.reqs]){if(S[q.k]>=q.need){S.reqs.splice(S.reqs.indexOf(q),1);reqDone(q);continue}q.left-=dt;if(q.left<=0){S.reqs.splice(S.reqs.indexOf(q),1);reqFail(q)}}
 if(S.vis&&S.t>=S.vis.until)visLeave('ignored');
 if(!S.vis&&S.stage>=V_ST){if(!S.vNext)S.vNext=S.t+90;else if(S.t>=S.vNext)visArrive()}};
// a failed trader: Trade Hub sales pay 25% less for a while
const _put47=put;put=function(g,a,pi){if(g&&g.t==='market'&&boostOn('hubpen')){const c0=S.cr;_put47(g,a,pi);S.cr=c0+(S.cr-c0)*.75;return}_put47(g,a,pi)};
// the Engineer: buildings cost 5% less
const _costOf47=costOf;costOf=function(t,pi){const c=_costOf47(t,pi);if(!S.spec.includes('engineer'))return c;const o={};for(const k in c)o[k]=Math.ceil(c[k]*.95);return o};

// ---------- the visitor on the map: walks in from the edge, waits with a bubble ----------
function visSpot(){const p=P(),n=p.size,c=Math.floor(n/2);for(let r=0;r<n;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=c+dx,y=c+dy;if(x<0||y<0||x>=n||y>=n)continue;if(!p.grid[y*MW+x]&&!isVent(S.cur,y*MW+x))return[x*TS+TS/2,TOP+y*TS+TS-4]}return[n*TS/2,TOP+n*TS/2]}
function drawVisitor(x,y,kind,ph,mv){const d=VK[kind],O=C32.o,s=2,r=(a,b,w,h,c)=>R_(Math.round(x+a*s),Math.round(y+b*s),w*s,h*s,c),st=Math.floor(ph)%2;
 R_(x-7,y,14,2,'rgba(0,0,0,.3)');
 r(-3,-11,7,9,O);r(-2,-12,5,1,O);r(-3,-2,3,2,O);r(1,-2,3,2,O);
 r(-2,-11,5,4,kind==='astro'?C32.w1:d.c);r(-2,-11,2,1,'#ffffff');r(0,-9,2,2,C32.c2);r(1,-9,1,1,C32.c0);
 r(-2,-7,5,4,d.c);r(2,-7,1,4,mixHex(d.c,O,.35));r(-2,-5,5,1,d.acc);
 r(-2,-3,2,2+(mv&&st?-1:0),'#3d3f5c');r(1,-3,2,2+(mv&&!st?-1:0),'#2a2c44');
 if(kind==='trader'){r(-3,-12,7,1,'#a07a10');r(-2,-13,5,1,'#ffd447')}                                  // hat
 if(kind==='sci'){r(-3,-7,1,4,'#ffffff');r(3,-7,1,4,'#ffffff')}                                         // lab coat
 if(kind==='pilot'){r(-2,-12,5,1,'#5a2a10');r(-4,-10,1,2,'#ff9f43')}                                    // headset
 if(kind==='astro'){r(-1,-13,1,1,'#7dd3fc');r(-1,-14,1,1,'#ffffff')}}                                    // antenna
let visHit=null;
const _drawV47=drawV35;
drawV35=function(pi){_drawV47(pi);visHit=null;if(!S.vis&&!(vw&&vw.leaving))return;if(!P().col)return;
 if(!vw){const[tx,ty]=visSpot(),n=P().size;vw={x:-20,y:ty,tx,ty,ph:0};if(Math.random()<.5)vw.x=n*TS+20}
 const dt=Math.min(.05,1/60),sp=24;if(vw.leaving){vw.tx=-60;vw.ty=vw.y}
 const dx=vw.tx-vw.x,dy=vw.ty-vw.y,d=Math.hypot(dx,dy),mv=d>1;if(mv){vw.x+=dx/d*Math.min(d,sp*dt);vw.y+=dy/d*Math.min(d,sp*dt);vw.ph+=dt*8}
 if(vw.leaving&&vw.x<-50){vw=null;return}
 drawVisitor(vw.x,vw.y,vw.leaving?'astro':S.vis.kind,vw.ph,mv);
 if(!vw.leaving&&S.vis){const b=Math.round(Math.sin(wt*4)*1.5),X=Math.round(vw.x),Y=Math.round(vw.y)-36+b;R_(X-8,Y-8,16,13,C32.o);R_(X-7,Y-7,14,11,'#ffffff');R_(X-1,Y+5,3,2,C32.o);R_(X,Y+4,1,2,'#ffffff');
  R_(X-1,Y-5,2,5,'#e8664e');R_(X-1,Y+1,2,2,'#e8664e');visHit=[vw.x,vw.y-16,20]}};
const _worldTap47=worldTap;
worldTap=function(cx,cy){if(started&&visHit&&S.vis&&!beamMode&&moving===null&&!layoutMode){const[qx,qy]=toCv(cx,cy),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s;
  if(Math.hypot(X-visHit[0],Y-visHit[1])<=visHit[2]+4){sfx('click');visWindow();return}}
 _worldTap47(cx,cy)};

// ---------- Goals: the waiting visitor, reputation, specialists, boosts; the badge; the tracker ----------
const _renderBottom47=renderBottom;
renderBottom=function(){_renderBottom47();if(S&&S.vis&&!$('bMis').querySelector('.badge'))$('bMis').insertAdjacentHTML('beforeend','<span class="badge">!</span>')};
const _bMis47=$('bMis').onclick;
$('bMis').onclick=()=>{_bMis47();const h2=document.querySelector('#mbox h2');if(!h2)return;const v=S.vis,bs=S.boosts.filter(b=>b.until>S.t);
 h2.insertAdjacentHTML('afterend',`<div class="sec">Visitors</div>${v?`<div class="xfx on">${ic('pop')}<span><b>${VK[v.kind].n} ${v.name} is waiting</b><br>${typeof visLine==='function'?visLine(v):`${fmt(v.offer.need)} ${RN[v.offer.k]} within ${mmss(v.offer.T)}`}</span><button class="btn g" id="gVis">Talk</button></div>`:''}
 <div class="brk"><div>${ic('star')}<span>Reputation</span><span class="v">${Math.round(S.rep)} / 100</span></div>
 ${S.spec.length?`<div>${ic('pop')}<span>Specialists: ${S.spec.map(k=>`${SPEC[k][0]} (${SPEC[k][1]})`).join(', ')}</span></div>`:''}
 ${bs.map(b=>`<div>${ic(b.k==='rs'?'rs':b.k==='prod'?'star':'cr')}<span>${{rs:'+25% research',prod:'+15% production',hubpen:'Trade Hub prices −25%',norsb:'No research boosts'}[b.k]}</span><span class="v">${mmss(b.until-S.t)}</span></div>`).join('')}</div>`);
 const g=$('gVis');if(g){g.onclick=()=>{closeModal();visWindow()};setTimeout(()=>{const m=$('mbox');m.scrollTop=0;if(m.parentElement)m.parentElement.scrollTop=0},80)}};
const _renderTrack47=renderTrack;
renderTrack=function(){_renderTrack47();if(!S.reqs.length&&!reqShow.length)return;reqShow=reqShow.filter(d=>d.until>performance.now());const el=$('track');if(!el.classList.contains('on'))el.className='panel on';
 el.insertAdjacentHTML('beforeend',`<div class="tcon treq">${S.reqs.map(q=>{const have=Math.min(S[q.k],q.need);return`<div class="tci${q.left<60?' late':''}">${ic(q.k)}<span class="tcn">${VK[q.kind].n}: ${fmt(have)} / ${fmt(q.need)} ${RN[q.k]}</span><span class="cbar"><i style="width:${(100*have/q.need).toFixed(1)}%"></i></span><span class="tct">${mmss(q.left)}</span></div>`}).join('')}${reqShow.map(d=>`<div class="tci ${d.ok?'done':'fail'}">${ic(d.q.k)}<span class="tcn">${VK[d.q.kind].n} ${d.q.name}</span><span class="tok">${d.ok?'✓ Done':'✗ Failed'}</span></div>`).join('')}</div>`)};

// ---------- guides ----------
TUTS.visitor={n:'Visitors',when:()=>!!S.vis&&!window.__SC.auto.awayPending,steps:[
 {text:'A <b>visitor</b> has arrived! Tap them on the map (or open Goals) to hear what they want. Helping them raises your <b>reputation</b>: more visitors, better rewards.',at:()=>null,btn:'Got it'}]};
TUTS.request={n:'Requests',when:()=>S.reqs.length>0&&!window.__SC.auto.awayPending,steps:[
 {text:'Requests show in the <b>Track</b> panel with a timer. Have the amount in stock before time runs out: it is handed over automatically. The timer only runs while you play.',at:()=>$('track'),btn:'Got it'}]};
window.__SC.vis={visArrive,visAccept,visDecline,visWindow,reqPick,VK,SPEC,get vw(){return vw},get hit(){return visHit}};
