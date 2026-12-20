// ================= STAR COLONY 3.5: mining, storage, beams, tutorials (Stage 2) =================
// Each planet has one crystal (PLANETS[pi].u). Extractors stand on deposits and mine it into a small buffer. Beams carry
// crystals between buildings on the same planet in pulses every few seconds. Storage holds them: on Luna the Storages
// ARE your Lunar Quartz total; on other planets Cargo Ports ship what is in Storage home. A building listed in FEED gets
// its planet's crystal by beam and then produces +25%. Overflow is lost: what doesn't fit where it arrives is gone.

// ---------- crystals and deposits ----------
const FEED={0:'lab',1:'factory',2:'oxy',3:'drill',4:'reactor',5:'farm'};   // planet -> the building its crystal feeds
const DEP_MAX=300,DEP_REGEN=.08,LUNA_REGEN=.2,PULSE=3,FEED_USE=.2,FED_BONUS=1.25,BEAM_EN=.5;
// Deposits live in full-map coordinates (the 20x20 map). A map of size n sits at offset (20-n)/2 inside it, which is
// how expandEven grows it, so deposits stay under their buildings when the map expands.
const mapOff=n=>(MW-n)/2;
// The 3.1 positions are tiles of the full 20x20 map (where a fully expanded 3.1 map showed them); the few beyond it
// are pulled just inside. Planets with none inside the first 6x6 map get one starter deposit there (chapter 1 starts
// with mining, and every new colony should be able to mine right away).
const DEPOS=PLANETS.map((_,pi)=>{const old=new Set();
 for(let k=0;old.size<6&&k<80;k++){const x=Math.floor(h01(pi*313+k*17)*26)-3,y=Math.floor(h01(pi*733+k*29)*26)-3;if(x>=1&&x<=4&&y>=1&&y<=4)continue;old.add(x+','+y)}
 // made on the old 20-wide world and moved to the centre of the 40-wide one (Stage 6b), so every deposit stays put
 const o=(MW0-6)/2,sh=(MW-MW0)/2,cl=v=>Math.max(0,Math.min(MW0-1,v)),L=new Set();let inStart=false;
 for(const t of old){const[x,y]=t.split(',').map(Number).map(cl);if(x>=o&&x<o+6&&y>=o&&y<o+6)inStart=true;L.add((x+sh)+','+(y+sh))}
 if(!inStart)L.add((4+o+sh)+','+(4+o+sh));
 return L});
function depKey(pi,x,y){const o=mapOff(S.pl[pi].size),k=(x+o)+','+(y+o);return DEPOS[pi].has(k)?k:null}
function isDepo(pi,x,y){return !!depKey(pi,x,y)}
const depOfTile=(pi,i)=>{const[x,y]=tileXY(i);return depKey(pi,x,y)};
// a deposit refills faster under an upgraded Extractor, by its level's output multiplier (LM: x1.8 at level 2, x2.8 at 3),
// so credits buy crystal flow; DM['pi:key'] = the level of the miner on it (from the last mineTick's pass, not saved)
// 4.0: Luna refills faster at the start (0.2/s = what one level 1 Research Lab eats), so one Extractor keeps one Lab fed
const regenAt=(pi,l)=>pi===0?LUNA_REGEN+DEP_REGEN*(LM[l]-1):DEP_REGEN*LM[l];
let DM={},DMn={};const depRegen=(pi,k)=>regenAt(pi,LM[DM[pi+':'+k]]?DM[pi+':'+k]:1);
const fmtR=v=>(Math.round(v*100)/100).toString();
const depMax=pi=>DEP_MAX*(pi===6?2:1);                                      // Ceres deposits hold twice as much
const depAmt=(pi,k)=>{if(k[0]==='R')return rdAmt(pi,k)/rdMax(pi,k)*depMax(pi);   // a rare deposit: its share, for the gauge (js/rare.js)
 const d=S.pl[pi].dep||(S.pl[pi].dep={});return d[k]===undefined?depMax(pi):d[k]};

// ---------- building roles ----------
const isMiner=g=>!!B[g.t].mine,isStore=g=>g.t==='store',isHub=g=>g.t==='relay'||g.t==='split'||g.t==='merge';
const canSend=g=>isMiner(g)||isStore(g)||isHub(g);
const canTake=(g,pi)=>isStore(g)||isHub(g)||g.t===FEED[pi]||g.t==='market'||g.t==='orb'||(typeof craftTakes==='function'&&craftTakes(g,pi));
// crystal prices at a Trade Hub (credits each). Feeding a building is still worth more over time.
const SELL={lq:3,rm:6,ice:6,mag:9,he:9,bio:12};
// a Trade Hub pays more per level: level 2 +25%, level 3 +50%
const HUBMUL=[1,1,1.25,1.5];
const linkCap=g=>g.t==='split'?4:g.t==='merge'?1:g.l;
// beam tiers (Stage 6b): Basic, Reinforced, Superconducting carry x1, x2, x4 per pulse (b.tier, default 1)
const BT=[0,1,2,4],MERGE_IN=4;
const rangeOf=g=>(g.t==='relay'||g.t==='merge'?6:4)+(g._rx||0);                  // _rx: Ceres planet boost (js/rare.js)
const stCap=g=>STCAP[g.l]*(g._sm||1);                                     // _sm: Luna planet boost (js/rare.js)
const bufCap=g=>g.t==='split'?16:g.t==='merge'?40*g.l:isHub(g)?10*g.l:6*g.l;
const feedCap=g=>8*g.l;
const perPulse=g=>g.t==='merge'?10:isHub(g)?10*g.l:6*g.l;                // a Merger's one beam: 10 a pulse, x2/x4 with a better beam
const tdist=(a,b)=>{const[ax,ay]=tileXY(a),[bx,by]=tileXY(b);return Math.hypot(ax-bx,ay-by)};
const crystalOf=pi=>PLANETS[pi].u;
// building id -> where it is, rebuilt whenever needed (buildings move, get demolished, maps expand)
let IX={};
function reindex(){IX={};each((g,pi,i)=>{if(!g.id)g.id=++S.nid;IX[g.id]={g,pi,i}})}
const outsOf=id=>S.beams.filter(b=>b.f===id);
// why a beam doesn't work right now ('' = fine)
function beamProblem(b){const a=IX[b.f],t=IX[b.t];if(!a||!t)return'gone';if(a.pi!==t.pi)return'planet';
 if(tdist(a.i,t.i)>rangeOf(a.g)+.01)return'range';if(a.g.dis>0||t.g.dis>0)return'damaged';return''}

// ---------- simulation (called from tick) ----------
let pulseT=0,lqSum;
function roomOf(g){if(g.t==='market')return 1e9;if(isStore(g))return stCap(g)-(g.st||0);if(isHub(g))return bufCap(g)-(g.buf||0)-(g.rb||0);return feedCap(g)-(g.feed||0)}
function put(g,a,pi){if(g.t==='market'){const k=crystalOf(pi),rest=typeof conDeliver==='function'?conDeliver(k,a):a,c=rest*(SELL[k]||3)*HUBMUL[g.l||1];S.cr+=c;S._soldIn=(S._soldIn||0)+c;return}if(isStore(g)){if(pi===0)S._lqIn=(S._lqIn||0)+a;g.st=(g.st||0)+a}else if(isHub(g))g.buf=(g.buf||0)+a;else g.feed=(g.feed||0)+a}
// Luna's Storages hold your Lunar Quartz: S.lq always equals what is in them. Spending or earning Lunar Quartz
// elsewhere (costs, rewards) is taken from or put into the Storages here; what doesn't fit is lost.
function lunaSync(){const st=[];S.pl[0].grid.forEach(g=>{if(g&&g.t==='store'){g.st=g.st||0;st.push(g)}});
 let sum=st.reduce((a,g)=>a+g.st,0);
 if(lqSum!==undefined&&Math.abs(S.lq-lqSum)>1e-9){let d=S.lq-lqSum;
  if(d<0){const s0=sum;for(const g of st)if(s0>0)g.st=Math.max(0,g.st+d*g.st/s0)}
  else for(const g of st){const add=Math.min(stCap(g)-g.st,d);if(add>0){g.st+=add;d-=add}}
  sum=st.reduce((a,g)=>a+g.st,0)}
 S.lq=sum;lqSum=sum;S.pl[0].stock=sum}
function mineTick(dt,w,r){
 reindex();lunaSync();
 S.beams=S.beams.filter(b=>IX[b.f]&&IX[b.t]);                              // demolished ends
 S.pl.forEach((p,pi)=>{if(!p.col)return;const d=p.dep||(p.dep={});for(const k in d){d[k]+=depRegen(pi,k)*dt;if(d[k]>=depMax(pi))delete d[k]}});
 each((g,pi,i)=>{g._idle='';
  if(isMiner(g)){const k=depOfTile(pi,i);if(k&&k[0]!=='R')DMn[pi+':'+k]=Math.max(DMn[pi+':'+k]||0,g.l);if(g.dis>0)return;if(!k){g._idle='Not on a crystal deposit';return}if(k[0]==='R'){rareMine(g,pi,k,w,r,dt);return}   // a rare deposit (js/rare.js)
   g.buf=g.buf||0;const cap=bufCap(g);
   if(g.buf>=cap-1e-6){g._idle=outsOf(g.id).length?'Its beams can\'t take more':'Full: link a beam to move its crystals';g._rate=0;return}
   const d=B[g.t],want=d.mine*LM[g.l]*w*(d.en<0?r:1)*kmod(pi,crystalOf(pi))*(1+(S.netb||0))*(g._xm||1)*(g._adj||1)*dt,amt=depAmt(pi,k),got=Math.max(0,Math.min(want,amt,cap-g.buf));
   S.pl[pi].dep[k]=amt-got;g.buf+=got;g._rate=got/dt;if(amt<.05)g._idle='Deposit empty: it refills slowly'}
  if(g.t===FEED[pi]||((g.feed||0)>0&&g.t!=='refin'&&g.t!=='orb')){g.feed=g.feed||0;g._fed=g.feed>0&&g.dis<=0;if(g._fed)g.feed=Math.max(0,g.feed-FEED_USE*LM[g.l]*dt)}else g._fed=false;
  if(isHub(g)&&(g.buf||0)>=bufCap(g)-1e-6)g._idle='Its beams can\'t take more';
  if(g.t==='merge'&&g.dis<=0){if(!outsOf(g.id).length&&(g.buf||0)>0)g._idle='Full: link a beam to move its crystals';else if(g._weak)g._idle='Its output beam is too weak for what comes in: upgrade the beam'}
  if(isStore(g)&&(g.st||0)>=stCap(g)-.5&&(S.pl[pi]._loss||0)>.01)g._idle='Full: new crystals are lost'});
 pulseT+=dt;if(pulseT>=PULSE){pulseT-=PULSE;pulse()}
 DM=DMn;DMn={};lunaSync()}
// one pulse: every source sends along its beams. Sources that hold stock (Storage) send only what fits; the others
// send their whole share and what doesn't fit is lost. Shares are equal (round-robin); a Splitter set to "fill in
// order" fills its beams one after another instead.
function pulse(){const src=[];each((g,pi,i)=>{if(g.dis<=0&&canSend(g))src.push({g,pi,i});
  if(g.t==='merge'){const o=outsOf(g.id)[0];g._weak=!!o&&(g._want||0)>perPulse(g)*BT[o.tier||1]+1e-6;g._want=0}});   // what its inputs wanted to send last pulse vs its beam
 const ord=g=>g.t==='merge'?2:isHub(g)?1:0;src.sort((a,b)=>ord(a.g)-ord(b.g));   // mines and stores first, hubs pass on after, Mergers last (they gather first)
 const loss=PLANETS.map(()=>0);for(const b of S.beams)b._got=0;S._lqIn=0;S._soldIn=0;
 for(const{g,pi}of src){const outs=outsOf(g.id).filter(b=>!beamProblem(b));if(!outs.length)continue;
  const hold=isStore(g);let A=hold?(g.st||0):(g.buf||0);if(A<=1e-6)continue;
  const cap=perPulse(g),order=g.fill==='order';let sent=0;
  const give=(b,amt)=>{const t=IX[b.t].g,room=Math.max(0,roomOf(t));let s=Math.min(amt,cap*BT[b.tier||1]);if(t.t==='merge')t._want=(t._want||0)+s;if(hold||order)s=Math.min(s,room);
   if(s<=1e-6){b._ok=(b._ok??1)*.8;return 0}
   const acc=Math.min(s,room);put(t,acc,IX[b.t].pi);b._got+=acc;if(t.t==='merge'){S.net.merged=(S.net.merged||0)+acc;if(s>acc)S.net.mgLost=(S.net.mgLost||0)+s-acc}if(!hold&&!isHub(t))S._arr=(S._arr||0)+acc;loss[pi]+=s-acc;b._ok=(b._ok??1)*.8+(acc/s)*.2;b._t=wt;b._amt=s;return s};
  if(order){for(const b of outs){if(A<=1e-6)break;const s=give(b,A);A-=s;sent+=s}}
  else{const share=A/outs.length;for(const b of outs)sent+=give(b,share)}
  if(hold)g.st-=sent;else g.buf-=sent}
 S.pl.forEach((p,pi)=>{p._loss=(p._loss||0)*.6+loss[pi]/PULSE*.4});
 for(const b of S.beams)b._fl=(b._fl||0)*.4+b._got/PULSE*.6;
 S._lqr=(S._lqr||0)*.4+S._lqIn/PULSE*.6;S._sold=(S._sold||0)*.4+S._soldIn/PULSE*.6}
// Cargo Ports ship what is in a planet's Storages home (not Luna: its Storages are home)
function shipCrystals(R,dt){S.pl.forEach((p,pi)=>{const u=crystalOf(pi);if(!p.col||!u||pi===0)return;let cap=0,sum=0;const st=[];
 p.grid.forEach(g=>{if(!g)return;if(g.t==='cargo'&&g.dis<=0)cap+=2*LM[g.l]*(g._fed?FED_BONUS:1);if(g.t==='store'){g.st=g.st||0;sum+=g.st;st.push(g)}});
 const mv=Math.min(sum,cap*dt);if(mv>0)for(const g of st)g.st-=mv*g.st/sum;R[u]+=mv/dt;S.ship[pi]=cap;p.stock=sum-mv})}
// energy for beams, and +25% from a fed Fusion Reactor
const _calc35=calc;
calc=function(){const c=_calc35();c.enC+=S.beams.length*BEAM_EN;each((g,pi)=>{if(g._fed&&g.t==='reactor'&&g.dis<=0)c.enP+=B.reactor.en*LM[g.l]*enMod(pi)*(FED_BONUS-1)});return c};

// ---------- drawing (world px, called from drawWorld) ----------
function spriteTop(e){const[x,y]=tileXY(e.i),sp=SPR[e.g.t];return{x:x*TS+TS/2,y:TOP+y*TS+TS-sp.height+5}}
function beamCurve(b){const a=IX[b.f],t=IX[b.t];const p0=spriteTop(a),p2=spriteTop(t),d=Math.hypot(p2.x-p0.x,p2.y-p0.y);
 return{p0,p2,c:{x:(p0.x+p2.x)/2,y:Math.min(p0.y,p2.y)-14-d*.22}}}
const qpt=(C,k)=>({x:(1-k)*(1-k)*C.p0.x+2*(1-k)*k*C.c.x+k*k*C.p2.x,y:(1-k)*(1-k)*C.p0.y+2*(1-k)*k*C.c.y+k*k*C.p2.y});
const flowLbl=[];let t35=0,t35p=performance.now();
function drawV35(pi){reindex();{const n=performance.now();t35+=Math.min(.1,(n-t35p)/1000)*(paused?0:1);t35p=n}const col=(CRYCOL[crystalOf(pi)]||CRYCOL.lq);
 // deposit gauges under miners, and idle marks
 for(const id in IX){const e=IX[id];if(e.pi!==pi)continue;const g=e.g,[x,y]=tileXY(e.i),sp=SPR[g.t],dx=x*TS,dy=TOP+y*TS+TS-sp.height,base=TOP+y*TS+TS;
  if(isMiner(g)){const k=depOfTile(pi,e.i);if(k){const f=depAmt(pi,k)/depMax(pi);R_(dx+5,base-4,22,4,'#090D16');R_(dx+6,base-3,20,2,'#0B101B');R_(dx+6,base-3,Math.round(20*f),2,f<.2?'#F87171':col[1])}}
  }                                                                            // problems: badges in js/problems.js
 // beams: a soft glow and a bright core; brighter when what they carry arrives; a spark after each pulse
 for(const b of S.beams){const a=IX[b.f];if(!a||a.pi!==pi||!IX[b.t])continue;const C=beamCurve(b),bad=beamProblem(b),live=wt-(b._t??-99)<PULSE*2.5/Math.max(1,speed)+1;
  const q=bad?0:!live?.3:(b._ok??1)>.9?1:(b._ok??1)>.6?.7:.45;
  wx.save();wx.lineCap='round';wx.beginPath();wx.moveTo(C.p0.x,C.p0.y);wx.quadraticCurveTo(C.c.x,C.c.y,C.p2.x,C.p2.y);
  if(bad){wx.setLineDash([4,4]);wx.strokeStyle='rgba(248,113,113,.85)';wx.lineWidth=1.5;wx.stroke()}
  else{const sk=(typeof SKINS!=='undefined'&&SKINS[S.skin])||['56,189,248','186,240,255'],tr=b.tier||1,src=a.g,weak=src.t==='merge'&&src._weak,fl=weak&&Math.floor(wt*8)%3===0;
   wx.strokeStyle=`rgba(${sk[0]},${(.18+.3*q).toFixed(2)})`;wx.lineWidth=[0,5,8,10][tr];wx.stroke();
   if(tr===3){wx.strokeStyle=`rgba(255,255,255,${(.25+.25*Math.sin(wt*6+b.f)).toFixed(2)})`;wx.lineWidth=5;wx.stroke()}
   wx.strokeStyle=fl?'rgba(251,191,36,.95)':tr===3?`rgba(255,255,255,${(.6+.4*q).toFixed(2)})`:`rgba(${sk[1]},${(.35+.6*q).toFixed(2)})`;wx.lineWidth=[0,1.5,2.5,2.5][tr];wx.stroke();
   if(weak){wx.setLineDash([3,6]);wx.lineDashOffset=-wt*30;wx.strokeStyle=`rgba(251,191,36,${fl?.9:.55})`;wx.lineWidth=2;wx.stroke()}}
  wx.restore();
  // crystals travelling along the beam: more of them when more flows, one trip takes 1.6 s
  const fl=b._fl||0;if(!bad&&live&&fl>.005){const n=Math.min(6,Math.max(1,Math.round(fl*5))),tc=t35+b.f*.37;
   for(let j=0;j<n;j++){const k=(tc/1.6+j/n)%1,P=qpt(C,k),Q=qpt(C,Math.max(0,k-.04)),x=Math.round(P.x),y=Math.round(P.y);
    R_(Math.round(Q.x)-1,Math.round(Q.y)-1,2,2,col[2]);R_(x-2,y-2,4,4,col[1]);R_(x-1,y-2,2,1,col[0]);R_(x-1,y-1,1,1,'#ffffff')}
   const A=qpt(C,.5),txt='+'+(fl<10?fl.toFixed(1):Math.round(fl))+'/s';flowLbl.push([A.x,A.y-5,txt])}}
 const done=[];for(let[x,y,t]of flowLbl){wx.save();wx.font='bold 7px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='center';wx.textBaseline='bottom';
  const w=wx.measureText(t).width;   // labels never cover each other: move up until free
  for(let k=0;k<6&&done.some(r=>Math.abs(r[0]-x)<(r[2]+w)/2+3&&Math.abs(r[1]-y)<10);k++)y-=10;done.push([x,y,w]);wx.fillStyle='rgba(5,8,16,.78)';wx.fillRect(Math.round(x-w/2-2),Math.round(y-8),Math.ceil(w)+4,9);wx.fillStyle='#bdf3ff';wx.fillText(t,Math.round(x),Math.round(y));wx.restore()}
 flowLbl.length=0
 // beam mode: the source's range and every valid target
 if(beamMode){const a=IX[beamMode.id];if(a&&a.pi===pi){const p=spriteTop(a),[sx,sy]=tileXY(a.i),R=rangeOf(a.g)*TS,pu=.4+.3*Math.sin(wt*5);
  wx.save();wx.setLineDash([3,5]);wx.strokeStyle=`rgba(56,189,248,${pu.toFixed(2)})`;wx.lineWidth=1.5;wx.beginPath();wx.arc(sx*TS+TS/2,TOP+sy*TS+TS/2,R+TS/2,0,7);wx.stroke();wx.restore();
  for(const id in IX){const e=IX[id];if(e.pi!==pi||!beamOk(a,e,true))continue;const[x,y]=tileXY(e.i),X=x*TS,Y=TOP+y*TS;wx.fillStyle=`rgba(56,189,248,${(pu+.25).toFixed(2)})`;
   wx.fillRect(X,Y,TS,2);wx.fillRect(X,Y+TS-2,TS,2);wx.fillRect(X,Y,2,TS);wx.fillRect(X+TS-2,Y,2,TS)}}}}

// ---------- making and removing beams ----------
let beamMode=null;
// can a beam go from a to e? quiet=true: just answer; otherwise also return the reason as text
function beamOk(a,e,quiet){const pi=a.pi,why=t=>quiet?false:t;
 if(e.g.id===a.g.id)return why('');
 if(e.pi!==pi)return why('Beams stay on one planet.');
 if(!canTake(e.g,pi)){const fk=Object.keys(FEED).find(q=>FEED[q]===e.g.t);   // a feedable building on another planet's crystal?
  return why(fk===undefined?`A ${B[e.g.t].n} can't take crystals.`:`A ${B[e.g.t].n} is fed with ${RN[crystalOf(+fk)]}, which only ${PLANETS[+fk].n} mines. Bring it with Orbital Relays (${STAGES[4].n}).`)}
 if(tdist(a.i,e.i)>rangeOf(a.g)+.01)return why(`Out of range: ${rangeOf(a.g)} tiles from the ${B[a.g.t].n}.${a.g.t==='relay'?'':' A Relay Tower reaches further.'}`);
 if(S.beams.some(b=>b.f===a.g.id&&b.t===e.g.id))return why('These two are already linked.');
 if(e.g.t==='merge'&&S.beams.filter(b=>b.t===e.g.id).length>=MERGE_IN)return why(`A Merger takes up to ${MERGE_IN} beams.`);
 if(S.beams.some(b=>b.f===e.g.id&&b.t===a.g.id))return why('That would send crystals straight back.');
 return quiet?true:''}
function beamStart(i){reindex();const g=P().grid[i];if(!g)return;const n=outsOf(g.id).length;
 if(n>=linkCap(g)){sfx('err');toast(`The ${B[g.t].n} has ${n} of ${linkCap(g)} beams.${g.t!=='split'&&g.l<3?' Upgrade it for one more.':''}`);return}
 beamMode={id:g.id};sel=null;moving=null;closeModal();renderBuild();showBeamHint()}
function beamPick(i){const a=IX[beamMode.id],g=P().grid[i];
 if(!a){beamCancel();return}
 if(!g){toast('Tap a building to link to');return}
 const e={g,pi:S.cur,i},why=beamOk(a,e,false);
 if(g.id===a.g.id){beamCancel();return}
 if(why){sfx('err');vibe(30);toast(why);return}
 S.beams.push({f:a.g.id,t:g.id});sfx('build');vibe(20);floatAt(i,'Beam linked!');beamMode=null;showBeamHint();renderRes();checkProgress();save()}
function beamCancel(){beamMode=null;showBeamHint()}
function showBeamHint(){let h=$('beamhint');if(!h){h=document.createElement('div');h.id='beamhint';h.className='panel';$('gridwrap').appendChild(h)}
 if(!beamMode){h.style.display='none';return}
 h.innerHTML=`<span>Tap where the crystals should go</span><button id="bhX">Cancel</button>`;h.style.display='flex';$('bhX').onclick=()=>{beamCancel();toast('Beam cancelled')}}
// tapping a beam on the map: the nearest curve within ~12 screen px
function beamHit(cx,cy){reindex();const[qx,qy]=toCv(cx,cy),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s,tol=Math.max(4,12*view.dpr/view.s);let best=null,bd=tol;
 for(const b of S.beams){const a=IX[b.f];if(!a||a.pi!==S.cur||!IX[b.t])continue;const C=beamCurve(b);
  for(let k=.12;k<=.88;k+=.04){const P=qpt(C,k),d=Math.hypot(P.x-X,P.y-Y);if(d<bd){bd=d;best=b}}}
 return best}
function beamInfo(b){const a=IX[b.f],t=IX[b.t],bad=beamProblem(b),ok=Math.round((b._ok??1)*100);
 modal(`<h2>${img(a.g.t)}<span>Beam<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${B[a.g.t].n} → ${B[t.g.t].n}</span></span></h2>
 <div class="stats"><div>${ic(crystalOf(a.pi))}${RN[crystalOf(a.pi)]}</div><div>${ic('en')}−${BEAM_EN} energy</div><div>${ic('map')}${tdist(a.i,t.i).toFixed(1)} of ${rangeOf(a.g)} tiles</div><div>${ic('target')}${bad?'<span class="neg">Not working</span>':ok+'% arrives'}</div><div>${ic(crystalOf(a.pi))}${bad?'—':'carrying '+(b._fl||0).toFixed(2)+'/s'}</div></div>
 ${bad==='range'?'<p class="neg">Out of range since a building moved. Move it back closer, or remove this beam.</p>':''}
 <div class="row2"><button class="btn red" id="bmDel">Remove beam</button><button class="btn" data-close>Close</button></div>`);
 $('bmDel').onclick=()=>{S.beams=S.beams.filter(x=>x!==b);sfx('del');closeModal();toast('Beam removed');renderRes();save()}}

// ---------- hooks into the 3.1 code ----------
// map taps: beam mode picks a target; a tap on a beam opens it; deposits only take extractors
const _worldTap35=worldTap;
worldTap=function(cx,cy){if(started&&P().col&&!beamMode&&!sel&&moving===null&&!layoutMode){const b=beamHit(cx,cy);if(b){sfx('click');beamInfo(b);return}}_worldTap35(cx,cy)};
const _tileClick35=tileClick;
tileClick=function(i){const p=P();if(!p.col||layoutMode){beamMode=null;showBeamHint();_tileClick35(i);return}
 if(beamMode){beamPick(i);return}
 const g=p.grid[i],k=depOfTile(S.cur,i);
 if(!g&&moving!==null){const m=p.grid[moving];if(m&&!!B[m.t].dep!==!!k){sfx('err');toast(B[m.t].dep?'An extractor has to stay on a crystal deposit':'Only extractors can stand on a crystal deposit');moving=null;return}}
 if(!g&&!sel&&moving===null&&k){sfx('scan');const a=depAmt(S.cur,k),u=crystalOf(S.cur);
  toast(`<b>${RN[u]} deposit</b><br><span style="font-size:12px">${fmt(a)} of ${depMax(S.cur)} · refills slowly. Build a Crystal Extractor here to mine it.</span>`);return}
 if(!g&&sel){const d=B[sel];
  if(d.dep&&!k){sfx('err');toast(`Build the ${d.n} on a crystal deposit (the glowing crystals)`);return}
  if(!d.dep&&k){sfx('err');toast('Only an extractor can be built on a crystal deposit');return}}
 _tileClick35(i)};
window.__SC.tileClick=tileClick;
// the building window: what it mines, holds or needs, its beams, and the Beam button
const _openTile35=openTile;
openTile=function(i){_openTile35(i);const p=P(),g=p.grid[i];if(!g)return;reindex();const h=panel35(g,i);if(!h)return;
 const mv=$('tMove');if(mv)mv.closest('.row2').insertAdjacentHTML('beforebegin',h);bind35(g,i)};
function panel35(g,i){const pi=S.cur,u=crystalOf(pi),d=B[g.t],L=[];let h='';
 const line=(icon,t)=>L.push(`<div>${ic(icon)}<span>${t}</span></div>`);
 if(isMiner(g)){const k=depOfTile(pi,i);if(k&&k[0]==='R')rareLines(g,pi,k,line);else{if(k)line(u,`Deposit ${fmt(depAmt(pi,k))} / ${depMax(pi)} · refills ${fmtR(depRegen(pi,k))}/s${g.l<3?` (level ${g.l+1}: ${fmtR(regenAt(pi,g.l+1))}/s)`:''}`);
  line(u,`Mining ${(g._rate||0).toFixed(2)}/s · holds ${fmt(g.buf||0)} / ${bufCap(g)}`)}}
 if(isStore(g)){line(u,`Holds ${fmt(g.st||0)} / ${fmt(stCap(g))} ${RN[u]}`);
  line(pi===0?'lq':'rocket',pi===0?'Luna\'s Storages are your Lunar Quartz total':countOn(pi,'cargo')?'Cargo Ports ship it home':'Build a Cargo Port to ship it home');
  if((p35loss(pi))>.01)line('fire',`<span class="neg">Full: losing ${p35loss(pi).toFixed(1)}/s on ${PLANETS[pi].n}</span>`)}
 if(isHub(g))line(u,`Passing on ${fmt(g.buf||0)} / ${bufCap(g)}${g.t==='split'?` · ${g.fill==='order'?'fills in order':'shares round-robin'}`:''}`);
 const fp=Object.keys(FEED).find(q=>FEED[q]===g.t);
 if(fp!==undefined){if(+fp===pi)line(crystalOf(pi),g._fed?`<span class="pos">Fed by beam: +25%</span> · uses ${(FEED_USE*LM[g.l]).toFixed(1)}/s`:`Beam ${RN[crystalOf(pi)]} here for +25%`);
  else line(crystalOf(+fp),`<span class="mut">Fed with ${RN[crystalOf(+fp)]}: on ${PLANETS[+fp].n}, or sent from there by Orbital Relay${S.stage<4?' (Metropolis)':''}</span>`)}
 if(g._idle)line('fire',`<span style="color:#fbbf24">${g._idle}</span>`);
 if(g.t==='market'){const have=[...UNI,...RARE].filter(k=>S[k]>=1);
  h+=`<div class="sec">Sell crystals</div>`;
  h+=have.length?`<div class="brk">${have.map(k=>`<div class="sellrow">${ic(k)}<span class="sl"><b>${RN[k]}</b><span class="mut">${fmt(S[k])} held · ${+(SELL[k]*HUBMUL[g.l]).toFixed(2)} credits each</span></span><span class="sellb">${[10,50].map(n=>`<button class="btn" data-sell="${k}" data-n="${n}"${S[k]<n?' disabled':''}>${n}</button>`).join('')}<button class="btn g" data-sell="${k}" data-n="all">All</button></span></div>`).join('')}</div>`
   :`<p style="font-size:12.5px;color:#94A3B8">No crystals to sell yet. Mine them with a Crystal Extractor and beam them into a Storage.</p>`;
  line('scan',`Beam crystals into this Trade Hub to sell them automatically${S._sold>.01?` · <span class="pos">+${S._sold.toFixed(1)} credits/s</span>`:''}`)}
 if(L.length)h+=`<div class="brk">${L.join('')}</div>`;
 if(canSend(g)){const outs=outsOf(g.id);
  h+=`<div class="sec">Beams ${outs.length} / ${linkCap(g)}</div>`;
  if(outs.length)h+=`<div class="brk">${outs.map((b,k)=>{const t=IX[b.t],bad=beamProblem(b);return`<div>${t?img(t.g.t):''}<span>${t?B[t.g.t].n:'?'}${bad?' <span class="neg">· '+(bad==='range'?'out of range':bad)+'</span>':''}</span>${typeof beamTierBtn==='function'?beamTierBtn(b,k):''}<button class="btn red" style="margin-left:${typeof beamTierBtn==='function'?'4px':'auto'};padding:3px 10px" data-unbeam="${k}">✕</button></div>`}).join('')}</div>`;
  h+=`<div class="row2"><button class="btn g${outs.length<linkCap(g)?'':' dim'}" id="tBeam">${ic('scan')}Beam${outs.length<linkCap(g)?'':' (full)'}</button>${g.t==='split'?`<button class="btn" id="tMode">${g.fill==='order'?'Fill in order':'Round-robin'}</button>`:''}</div>`}
 const inn=S.beams.filter(b=>b.t===g.id).length;if(inn&&!canSend(g))h+=`<p style="font-size:12.5px;color:#94A3B8">${inn} beam${inn>1?'s bring':' brings'} crystals here.</p>`;
 return h}
const p35loss=pi=>S.pl[pi]._loss||0;
function sellCrystal(k,n,l){const q=Math.floor(n==='all'?S[k]:Math.min(+n,S[k]));if(q<1){sfx('err');return 0}
 S[k]-=q;const c=Math.round(q*SELL[k]*HUBMUL[l||1]);S.cr+=c;sfx('good');vibe(15);toast(`Sold <b>${fmt(q)} ${RN[k]}</b> for <b>${fmt(c)}</b> credits`);if(k==='lq')lunaSync();renderRes();save();return c}
function bind35(g,i){const b=$('tBeam');if(b)b.onclick=()=>beamStart(i);
 document.querySelectorAll('[data-sell]').forEach(x=>x.onclick=()=>{if(sellCrystal(x.dataset.sell,x.dataset.n,g.l))openTile(i)});
 const m=$('tMode');if(m)m.onclick=()=>{g.fill=g.fill==='order'?undefined:'order';sfx('click');save();openTile(i)};
 document.querySelectorAll('[data-unbeam]').forEach(x=>x.onclick=()=>{const o=outsOf(g.id)[+x.dataset.unbeam];S.beams=S.beams.filter(q=>q!==o);sfx('del');save();openTile(i)})}
// Esc also leaves beam mode
addEventListener('keydown',e=>{if(e.key==='Escape'&&beamMode){beamCancel();toast('Beam cancelled')}},true);

// ---------- just-in-time tutorials ----------
// Each tutorial: when() -> show it now (first time only); 1-3 steps. A step: text; at() -> a DOM element or a map tile
// index to spotlight (or null); done() -> the player did it; back() -> return to the previous step; or btn: a label
// for a read-only step. Shown once (S.tut[id]); all can be replayed from Menu -> Guides.
const $q=s=>document.querySelector(s);
const modalOpen=()=>$('modal').style.display==='flex';
const findT=t=>{const p=P();for(let i=0;i<p.grid.length;i++){const g=p.grid[i];if(g&&g.t===t)return i}return null};
const freeDepo=()=>{const p=P(),n=p.size;let best=null,bd=1e9;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*MW+x;if(p.grid[i]||!depKey(S.cur,x,y))continue;const d=Math.hypot(x-2,y-2);if(d<bd){bd=d;best=i}}return best};
const TUTS={
 extractor:{n:'Your first Extractor',when:()=>S.cur===0&&count('ext')===0&&S.stage>=B.ext.st,steps:[
  {text:'Crystals! Mining starts here. Tap <b>Crystal Extractor</b>.',at:()=>$q('.bb[data-t="ext"]'),done:()=>sel==='ext'||count('ext')>0},
  {text:'Now tap the glowing crystal deposit to build it there.',at:freeDepo,done:()=>count('ext')>0,back:()=>sel!=='ext'&&count('ext')===0},
  {text:'An Extractor fills up and stops unless a beam carries its crystals away. Build a <b>Storage</b> within 4 tiles of it.',at:()=>$q('.bb[data-t="store"]'),btn:'Got it'}]},
 beam:{n:'Your first beam',when:()=>count('ext')>0&&count('store')>0&&S.beams.length===0,steps:[
  {text:'Time to link a beam. Tap your <b>Crystal Extractor</b>.',at:()=>findT('ext'),done:()=>modalOpen()&&openIdx!==null&&P().grid[openIdx]&&P().grid[openIdx].t==='ext'},
  {text:'Tap <b>Beam</b>.',at:()=>$q('#tBeam'),done:()=>!!beamMode,back:()=>!modalOpen()&&!beamMode},
  {text:'Now tap your <b>Storage</b>. Crystals zap along the beam every few seconds.',at:()=>findT('store'),done:()=>S.beams.length>0,back:()=>!beamMode&&S.beams.length===0}]}
};
let tut=null;
function tutStart(id){if(tut)tutClose();tut={id,k:-1};document.body.classList.add('tutOn');
 const sp=document.createElement('div');sp.id='tutSpot';const bx=document.createElement('div');bx.id='tutBox';bx.className='panel';document.body.append(sp,bx);tutGo(0)}
function tutGo(k){const T=TUTS[tut.id];tut.k=k;const st=T.steps[k];$('toast').innerHTML='';
 $('tutBox').innerHTML=`<div class="tt">${T.n} · ${k+1}/${T.steps.length}</div><p>${st.text}</p><div class="row2"><button class="btn" id="tutSkip">Skip</button>${st.btn?`<button class="btn g" id="tutNext">${st.btn}</button>`:''}</div>`;
 $('tutSkip').onclick=()=>tutClose(true);if(st.btn)$('tutNext').onclick=()=>k+1<T.steps.length?tutGo(k+1):tutClose(true,true);
 const at=st.at();if(typeof at==='number'){const[x,y]=tileXY(at);view.cx=x*TS+TS/2;view.cy=TOP+y*TS+TS/2;clampView()}
 else if(at&&at.closest('#build'))at.scrollIntoView({inline:'center',block:'nearest'})}
function tutClose(done,finished){if(!tut)return;tutEndAt=tutPlay;if(done){S.tut[tut.id]=1;save();if(finished)toast(`<b>${TUTS[tut.id].n}</b>: done! Replay it any time from Menu → Guides.`)}
 $('tutSpot')?.remove();$('tutBox')?.remove();tut=null;document.body.classList.remove('tutOn')}
// a map tile's rectangle on screen (CSS px)
function tileRect(i){const r=wc.getBoundingClientRect(),[x,y]=tileXY(i),sx=r.width/wc.width,sy=r.height/wc.height;return{left:r.left+(view.ox+x*TS*view.s)*sx,top:r.top+(view.oy+(TOP+y*TS)*view.s)*sy,width:TS*view.s*sx,height:TS*view.s*sy}}
function tutFrame(){requestAnimationFrame(tutFrame);if(!tut)return;const T=TUTS[tut.id],st=T.steps[tut.k];
 if(st.done&&st.done()){if(tut.k+1<T.steps.length)tutGo(tut.k+1);else tutClose(true,true);return}
 if(st.back&&tut.k>0&&st.back()){tutGo(tut.k-1);return}
 const at=st.at(),sp=$('tutSpot'),bx=$('tutBox');let R=null;
 // a window opened over a step that isn't about it (an event, a goal): step aside until it closes
 const away=modalOpen()&&!(at&&at.closest&&at.closest('#modal'));sp.style.visibility=bx.style.visibility=away?'hidden':'';if(away)return;
 if(typeof at==='number')R=tileRect(at);else if(at&&at.getClientRects().length)R=at.getBoundingClientRect();
 const W=innerWidth,H=innerHeight,bw=Math.min(320,W-24);bx.style.width=bw+'px';
 if(R){const p=6;Object.assign(sp.style,{display:'block',left:R.left-p+'px',top:R.top-p+'px',width:R.width+2*p+'px',height:R.height+2*p+'px'});
  const bh=bx.offsetHeight,below=R.top+R.height+14,above=R.top-14-bh;
  bx.style.left=Math.max(12,Math.min(W-bw-12,R.left+R.width/2-bw/2))+'px';bx.style.top=(below+bh<H-8||above<8?Math.min(below,H-bh-8):above)+'px'}
 else{sp.style.display='none';bx.style.left=(W-bw)/2+'px';bx.style.top=(H*.38)+'px'}}
requestAnimationFrame(tutFrame);
// a new guide starts only after no window has been open for 1.5 s (welcome screens open one after another)
let calmSince=0;
// One guide at a time, and a pause of TUT_GAP seconds of play (not paused, no window open) after each: guides that
// come up meanwhile wait in a queue, in the order they came up, and each shows when its turn comes and it still applies.
// TUT_SYS_GAP: guides on a new system wait 5 minutes of play after the last guide (js/guides.js).
// window.__SC.tutGap: test hook (dev/tests/s2lib.mjs sets 0).
const TUT_GAP=20,TUT_SYS_GAP=300;let tutQ=[],tutPlay=0,tutEndAt=-1e9;
setInterval(()=>{if(modalOpen()||!started)calmSince=performance.now();else if(!paused&&!tut)tutPlay+=.5;if(!started||!S||!S.tut)return;
 for(const id in TUTS)if(!S.tut[id]&&!tutQ.includes(id)&&TUTS[id].when())tutQ.push(id);tutQ=tutQ.filter(id=>!S.tut[id]);
 if(tut||performance.now()-calmSince<1500||!P().col||$('start').style.display!=='none')return;
 if(tutPlay-tutEndAt<(window.__SC.tutGap??TUT_GAP))return;
 // a guide on a new system (not marked urgent in js/guides.js) also waits TUT_SYS_GAP s of play after the last guide
 const id=tutQ.find(id=>TUTS[id].when()&&(TUTS[id].urgent||tutPlay-tutEndAt>=(window.__SC.tutGap??window.__SC.tutSysGap??TUT_SYS_GAP)));if(id)tutStart(id)},500);
function guidesPage(){modal(`<h2>${ic('scan')} Guides</h2><p style="font-size:13px">Short guides show up the first time something new unlocks. Replay any of them here.</p>
 <div class="brk">${Object.entries(TUTS).map(([id,T])=>`<div><span>${S.tut[id]?'✓':'○'}</span><span>${T.n}</span><button class="btn" style="margin-left:auto;padding:4px 12px" data-tut="${id}">Replay</button></div>`).join('')}</div>
 <div class="row2"><button class="btn" data-close>Close</button></div>`);
 document.querySelectorAll('[data-tut]').forEach(b=>b.onclick=()=>{closeModal();tutStart(b.dataset.tut)})}

// ---------- the 3.1 archive ----------
// 4.0 is a fresh start: a 3.1 save found on first open is copied to ARCH_KEY (load() in engine.js), never deleted.
function archivePage(){const t=localStorage.getItem(ARCH_KEY);
 if(!t){modal(`<h2>${ic('rocket')} 3.1 archive</h2><p>There is no 3.1 colony on this device.</p><div class="row2"><button class="btn" data-close>Close</button></div>`);return}
 let o;try{o=JSON.parse(t)}catch(e){o=null}
 const code='SC31:'+btoa(unescape(encodeURIComponent(t)));
 modal(`<h2>${ic('rocket')} 3.1 archive</h2><p style="font-size:13px">Your 3.1 colony is kept safe here. 4.0 is a fresh start, so it can't be played in this version, but you can export it.</p>
 ${o?`<div class="trait">${STAGES[o.stage]?STAGES[o.stage].n:''} · ${fmt(o.pop||0)} colonists · ${Math.floor((o.t||0)/60)} min played${o.when?`<br><span style="font-size:12px;color:#94A3B8">Saved ${new Date(o.when).toLocaleString()}</span>`:''}</div>`:''}
 <textarea class="code" readonly id="aCode">${code}</textarea>
 <div class="row2"><button class="btn g" id="aCopy">Copy code</button><button class="btn" id="aFile">Download file</button></div><div class="row2"><button class="btn" data-close>Close</button></div>`);
 $('aCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('Copied!')}catch(e){$('aCode').select();document.execCommand&&document.execCommand('copy');toast('Copied!')}};
 $('aFile').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='star-colony-3.1-archive.txt';document.body.appendChild(a);a.click();a.remove();toast('Archive file downloaded')}}
// Menu: Guides and the 3.1 archive
const _menu35=$('bMenu').onclick;
$('bMenu').onclick=()=>{_menu35();const r=$('mExp')&&$('mExp').closest('.row2');if(!r)return;
 r.insertAdjacentHTML('afterend',`<div class="row2"><button class="btn" id="mGuide">${ic('scan')}Guides</button><button class="btn" id="mArch">3.1 archive</button></div>`);
 $('mGuide').onclick=guidesPage;$('mArch').onclick=archivePage};
// ---------- Lunar Quartz in the resource bar ----------
const _renderRes35=renderRes;
renderRes=function(){_renderRes35();let cap=0,n=0;S.pl[0].grid.forEach(g=>{if(g&&g.t==='store'){cap+=stCap(g);n++}});
 const r=S._lqr||0,full=n&&S.lq>=cap-.5,sub=!n?(PC_LAYOUT.matches?'No Storage':'No store'):full?(PC_LAYOUT.matches?'Storage full':'Full'):r>.01?'▲ +'+r.toFixed(1)+'/s':`of ${fmt(cap)}`;
 $('res').insertAdjacentHTML('beforeend',card('lq',fmt(S.lq),sub,full||!n?'neg':r>.01?'pos':'mut'));$('res').classList.add('r9');
 const u=document.querySelector('#uniq [data-k="lq"]');if(u)u.remove()};
window.__SC.v35={get tutQ(){return tutQ},get tutPlay(){return tutPlay},TUT_GAP,sellCrystal,SELL,get IX(){return IX},reindex,pulse,beamStart,beamPick,tutStart,get tut(){return tut},get beamMode(){return beamMode},DEPOS,FEED};

// ---------- the crystal trader (Boss, 17 Dec 2026): an emergency valve, not a shop ----------
// From Star City, now and then (at most once every 40 minutes) a trader sells one batch of one world's crystal for a high
// price (TRADER_X times what a Trade Hub pays). It arrives in that world's Storages, only what fits, so the batch is
// sized to their free room. Mining and beams stay the main source. Saved: S.trT (when the last offer came).
const TRADER_GAP=2400,TRADER_X=40;let trLast=null;
function traderPick(){const L=[];S.pl.forEach((p,pi)=>{const u=crystalOf(pi);if(!p.col||!u||!SELL[u])return;let room=0;
  p.grid.forEach(g=>{if(g&&g.t==='store')room+=Math.max(0,stCap(g)-(g.st||0))});const n=Math.floor(Math.min(room,60+40*S.stage)/10)*10;if(n>=30)L.push({pi,u,n})});
 if(!L.length)return null;const o=L[Math.floor(Math.random()*L.length)];o.price=Math.round(o.n*SELL[o.u]*TRADER_X);return o}
function traderGive(pi,n){if(pi===0){S.lq+=n;lunaSync();return}
 for(const g of S.pl[pi].grid){if(n<=0)break;if(!g||g.t!=='store')continue;const a=Math.min(n,Math.max(0,stCap(g)-(g.st||0)));g.st=(g.st||0)+a;n-=a}}
function crystalTrader(force){if(!force&&(S.stage<3||S.t-(S.trT||0)<TRADER_GAP))return 0;const o=traderPick();if(!o)return 0;S.trT=S.t;trLast=o;sfx('good');
 modal(`<h2>${ic(o.u)} Crystal Trader</h2><p>A trader offers <b>${fmt(o.n)} ${RN[o.u]}</b> for <b>${fmt(o.price)} credits</b>, delivered into your Storages on ${PLANETS[o.pi].n}.</p><p style="font-size:12px;color:#94A3B8">A rare chance, and a steep price: your Extractors and beams are the way to get crystals.</p><div class="row2"><button class="btn g" id="eC">Buy</button><button class="btn" data-close>No thanks</button></div>`);
 $('eC').onclick=()=>{if(S.cr<o.price){sfx('err');toast('Not enough credits');return}S.cr-=o.price;traderGive(o.pi,o.n);sfx('coin');toast(`<b>${fmt(o.n)} ${RN[o.u]}</b> delivered on ${PLANETS[o.pi].n}`);closeModal();renderRes();save()};return 1}
EVENTS.push({w:2,f:()=>crystalTrader()});
window.__SC.trader={crystalTrader,traderPick,TRADER_GAP,TRADER_X,get last(){return trLast}};
window.__SC.depRegen=depRegen;
