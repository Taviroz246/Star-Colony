// ================= STAR COLONY 3.5: Living Worlds, part 3 (Stage 4): districts =================
// Four buildings of the same kind standing in a 2x2 square can be founded as a district (from Metropolis): the square
// glows with a "Found" tag; tapping it shows the one-time cost. A district gives its buildings +15% (housing,
// food/oxygen, research or output) and a residential district also +3 happiness. A building belongs to at most one
// district. Moving, demolishing or losing one of the four (a ruin) dissolves the district.
// Saved: g.dst (the district's number on each of its four buildings), S.dn (the last number used).
const DKIND={hab:'res',arc:'res',spire:'res',ring:'res',farm:'farm',oxy:'farm',ice:'farm',biox:'farm',lab:'sci',uni:'sci',qins:'sci',
 factory:'ind',mine:'ind',drill:'ind',harv:'ind',quant:'ind',refin:'ind',fab:'ind'};
const DN={res:['Residential','+15% housing, +3 happiness','#60a5fa'],farm:['Farming','+15% food and oxygen','#4ade80'],sci:['Science','+15% research','#c084fc'],ind:['Industry','+15% output','#fb923c']};
const D_ST=4,D_BONUS=1.15,D_HAP=3;
const distCost=()=>({cr:400*(S.stage+1),mi:60*(S.stage+1)});
function dist35(s){if(s.dn===undefined)s.dn=0;return s}
const _newState46=newState;newState=function(){return dist35(_newState46())};
const _upgradeSave46=upgradeSave;upgradeSave=function(s){return dist35(_upgradeSave46(s))};
dist35(S);
const kindOf=g=>g&&!g.ruin?DKIND[g.t]:null;
const sq=i=>[i,i+1,i+MW,i+MW+1];
// squares on a planet that could be founded now
function distCands(pi){const p=S.pl[pi],n=p.size,L=[];
 for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const T=sq(y*MW+x),G=T.map(j=>p.grid[j]),k=kindOf(G[0]);if(!k||G.some(g=>kindOf(g)!==k||g.dst))continue;L.push({pi,i:y*MW+x,k,T})}
 // overlapping squares: keep the first of each overlap
 const used=new Set(),R=[];for(const c of L){if(c.T.some(j=>used.has(j)))continue;c.T.forEach(j=>used.add(j));R.push(c)}return R}
// founded districts: number -> {pi, k, T (tiles)}, dissolving the broken ones
function distList(){const by={};each((g,pi,i)=>{if(g.dst)(by[g.dst]=by[g.dst]||[]).push({g,pi,i})});const R={};
 for(const id in by){const M=by[id],t0=Math.min(...M.map(m=>m.i)),k=kindOf(M[0].g),ok=M.length===4&&M.every(m=>m.pi===M[0].pi&&kindOf(m.g)===k)&&sq(t0).every(j=>M.some(m=>m.i===j));
  if(ok)R[id]={pi:M[0].pi,k,T:sq(t0)};else{M.forEach(m=>delete m.g.dst);if(started)toast(`<b>A ${DN[k||'res'][0]} District was dissolved</b><br><span style="font-size:12px">Its four buildings no longer stand together.</span>`)}}
 return R}
let DL={};
// every tick: the +15% (on top of neighbour bonuses, js/links.js) and the district list
const _mineTick46=mineTick;
mineTick=function(dt,w,r){_mineTick46(dt,w,r);DL=distList();for(const id in DL)for(const j of DL[id].T){const g=S.pl[DL[id].pi].grid[j];if(g)g._adj=(g._adj||1)*D_BONUS}};
const _hapBoost46=hapBoost;hapBoost=function(){let n=0;for(const id in DL)if(DL[id].k==='res')n++;return _hapBoost46()+n*D_HAP};
function distFound(c){const cur=distCands(c.pi).find(q=>q.i===c.i);if(!cur){toast('These four no longer form a square');return false}const cost=distCost();
 if(!canPay(cost)){sfx('err');toast('Not enough resources');return false}pay(cost);const id=++S.dn;for(const j of cur.T)S.pl[c.pi].grid[j].dst=id;
 const[x,y]=tileXY(c.i);if(c.pi===S.cur)spawn('gold',x*TS+TS,TOP+y*TS+TS,24);sfx('stage');vibe([30,30,60]);
 DL=distList();toast(`<b>${DN[cur.k][0]} District founded!</b><br>${DN[cur.k][1]}`);renderRes();checkProgress();save();return true}
function distWindow(c){const cost=distCost(),d=DN[c.k];
 modal(`<h2>${img(S.pl[c.pi].grid[c.i].t)}<span>Found a ${d[0]} District<br><span style="font-size:12px;color:#94A3B8;font-weight:600">Four ${d[0].toLowerCase()} buildings in a 2×2 square</span></span></h2>
 <div class="xfx on">${ic('star')}<span><b>${d[1]}</b><br>For these four buildings, as long as they stand together.</span></div>
 <p class="dcost" style="font-size:12.5px">One-time cost: ${Object.entries(cost).map(([k,v])=>`<span class="${S[k]>=v?'':'neg'}">${ic(k)}${fmt(v)}</span>`).join(' ')}</p>
 <div class="row2"><button class="btn g" id="dY">Found it</button><button class="btn" data-close>Later</button></div>`);
 $('dY').onclick=()=>{if(distFound(c))closeModal()}}

// ---------- on the map: plates and names under districts, glowing squares and "Found" tags ----------
function tileUnder(pi,x,y,X,Y){const g=S.pl[pi].grid[y*MW+x];if(!g||!g.dst||!DL[g.dst])return;const c=DN[DL[g.dst].k][2];wx.globalAlpha=.28;R_(X,Y,TS,TS,c);wx.globalAlpha=1}
let distHits=[];
const _drawV46=drawV35;
drawV35=function(pi){_drawV46(pi);distHits=[];const lbl=(t,X,Y,c,bg)=>{wx.save();wx.font='bold 7px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='center';wx.textBaseline='middle';const w=Math.ceil(wx.measureText(t).width)+8;
  wx.fillStyle=bg;wx.fillRect(Math.round(X-w/2),Y-5,w,10);wx.fillStyle=c;wx.fillRect(Math.round(X-w/2),Y-5,w,1);wx.fillStyle='#ffffff';wx.fillText(t,Math.round(X),Y+.5);wx.restore();return w};
 for(const id in DL){const d=DL[id];if(d.pi!==pi)continue;const[x,y]=tileXY(d.T[0]),c=DN[d.k][2];wx.globalAlpha=.8;R_(x*TS,TOP+y*TS+2*TS-1,2*TS,1,c);R_(x*TS,TOP+y*TS,1,2*TS,c);R_(x*TS+2*TS-1,TOP+y*TS,1,2*TS,c);wx.globalAlpha=1;
  lbl(DN[d.k][0],x*TS+TS,TOP+y*TS+2*TS-4,c,'rgba(8,12,24,.85)')}
 if(S.stage<D_ST||sel||moving!==null||layoutMode||beamMode||!S.pl[pi].col)return;
 const a=.45+.3*Math.sin(wt*4);
 for(const c of distCands(pi)){const[x,y]=tileXY(c.i),X=x*TS,Y=TOP+y*TS,col=DN[c.k][2];wx.globalAlpha=a;
  for(let k=0;k<2*TS;k+=4){R_(X+k,Y,2,1,col);R_(X+k,Y+2*TS-1,2,1,col);R_(X,Y+k,1,2,col);R_(X+2*TS-1,Y+k,1,2,col)}wx.globalAlpha=1;
  const w=lbl(`Found ${DN[c.k][0]} District`,X+TS,Y+TS,col,'rgba(8,12,24,.92)');distHits.push([X+TS-w/2-3,Y+TS-8,w+6,16,c])}};
const _worldTap46=worldTap;
worldTap=function(cx,cy){if(started&&P().col&&!beamMode&&!sel&&moving===null&&!layoutMode&&distHits.length){const[qx,qy]=toCv(cx,cy),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s;
  for(const[x,y,w,h,c]of distHits)if(X>=x&&X<=x+w&&Y>=y&&Y<=y+h){sfx('click');distWindow(c);return}}
 _worldTap46(cx,cy)};

// ---------- the building window and card ----------
const _openTile46=openTile;
openTile=function(i){_openTile46(i);const g=P().grid[i];if(!g)return;const mv=$('tMove');if(!mv)return;let h='';
 if(g.dst&&DL[g.dst])h=`<div class="xfx on">${ic('star')}<span><b>${DN[DL[g.dst].k][0]} District</b><br>${DN[DL[g.dst].k][1]}. Moving or demolishing one of the four dissolves it.</span></div>`;
 else if(DKIND[g.t]&&S.stage>=D_ST){const c=distCands(S.cur).find(q=>q.T.includes(i));if(c)h=`<div class="xfx">${ic('star')}<span><b>Can found a ${DN[c.k][0]} District</b><br>${DN[c.k][1]}</span><button class="btn g" id="dGo">Found</button></div>`}
 if(!h)return;mv.closest('.row2').insertAdjacentHTML('beforebegin',h);const b=$('dGo');if(b)b.onclick=()=>{const c=distCands(S.cur).find(q=>q.T.includes(i));if(c)distWindow(c)}};
const _bcardNotes46=bcardNotes;
bcardNotes=function(t){const L=_bcardNotes46(t);if(DKIND[t])L.push(`${ic('star')}4 ${DN[DKIND[t]][0].toLowerCase()} buildings in a 2×2 square${S.stage<D_ST?` (from ${STAGES[D_ST].n})`:''}: found a district, ${DN[DKIND[t]][1]}`);return L};

// ---------- guide ----------
TUTS.district={n:'Districts',when:()=>S.stage>=D_ST&&!Object.keys(DL).length&&distCands(S.cur).length>0,steps:[
 {text:'Four buildings of the same kind in a 2×2 square can become a <b>district</b>: +15%, and +3 happiness for homes. Tap the glowing <b>Found</b> tag on the map.',at:()=>null,btn:'Got it'}]};
window.__SC.dist={distCands,distFound,distWindow,distCost,get list(){return DL},get hits(){return distHits}};
