// Star Colony 3.5 Stage 7: "Where it comes from" in the Warp Gate and megaproject windows (Boss, 17 Dec 2026).
// For each crystal a stage needs from another world it says what is missing on the way (colony, Orbital Relay,
// a beam into it, the link, the beam into the structure) with a button to that world; for each rare mineral the
// stage costs that you don't have enough of, it says which world's rings to explore, with a button that starts Explore there.

const supOrbs=pi=>S.pl[pi]&&S.pl[pi].col?S.pl[pi].grid.map((g,i)=>g&&g.t==='orb'?{g,i}:null).filter(Boolean):[];
// what is missing for crystal c to reach the structure (id sid) on world T; returns [text, world to go to]
function supStep(c,T,sid,tn){const src=PLANETS.findIndex(p=>p.u===c);if(src<0||src===T)return null;
 const W=PLANETS[src].n,TW=PLANETS[T].n,C=`<b>${RN[c]}</b> ${/s$/.test(RN[c])?'come':'comes'} from <b>${W}</b>`;
 if(!S.pl[src].col)return[`${C}: colonize ${W} first, then send it by Orbital Relay.`,src];
 const so=supOrbs(src);if(!so.length)return[`${C}: build an Orbital Relay on ${W} and beam its ${RN[c]} into it.`,src];
 const ok=so.filter(o=>!o.g.ruin&&!o.g.dmg);if(!ok.length)return[`${C}: its Orbital Relay is ${so[0].g.ruin?'destroyed: rebuild it':'damaged: repair it'}.`,src];
 const fed=ok.filter(o=>S.beams.some(b=>b.t===o.g.id));if(!fed.length)return[`${C}: beam ${W}'s ${RN[c]} into its Orbital Relay.`,src];
 const to=supOrbs(T),toOk=to.filter(o=>!o.g.ruin&&!o.g.dmg);
 if(!to.length)return[`${C}: build an Orbital Relay on ${TW} too, near the ${tn}, and link ${W}'s relay to it.`,T];
 if(!toOk.length)return[`${C}: ${TW}'s Orbital Relay is ${to[0].g.ruin?'destroyed: rebuild it':'damaged: repair it'}.`,T];
 const linked=S.olinks.some(l=>fed.some(o=>o.g.id===l.f)&&toOk.some(o=>o.g.id===l.t));
 if(!linked)return[`${C}: link ${W}'s Orbital Relay to ${TW} (tap the relay, then <b>Link to another world</b>).`,src];
 if(sid!=null&&!S.beams.some(b=>b.t===sid&&toOk.some(o=>o.g.id===b.f)))return[`${C}: it reaches ${TW}'s Orbital Relay; beam from that relay into the ${tn}.`,T];
 return[`${C}: on its way by Orbital Relay.`,src,1]}
function supRare(pay){const L=[];for(const k in pay){const w=RARE.indexOf(k);if(w<0||(S[k]||0)>=pay[k])continue;const W=PLANETS[w].n;
  L.push([`<b>${RN[k]}</b>: you have ${fmt(Math.floor(S[k]||0))} of ${fmt(pay[k])}. It is found by exploring <b>${W}</b>'s rings: look for glints in the mist${S.pl[w].col?'':` (colonize ${W} first)`}.`,w,0,1])}return L}
function supHtml(L){if(!L.length)return'';return`<div class="sec">Where it comes from</div>`+L.map(([t,w,ok,ex],n)=>`<div class="supl" style="display:flex;gap:8px;align-items:center;margin:4px 0;font-size:13px"><span style="flex:1">${ok?'✓ ':''}${t}</span>${ok?'':`<button class="btn" data-sup="${n}" style="flex:none">${ex?'Explore ':'Go to '}${PLANETS[w].n}</button>`}</div>`).join('')}
function supWire(L){document.querySelectorAll('[data-sup]').forEach(b=>b.onclick=()=>{const[,w,,ex]=L[+b.dataset.sup];closeModal();S.cur=w;sel=null;moving=null;exitLayout(true);renderAll();
  if(!S.pl[w].col)return;if(ex){window.__SC.explore.enterExplore();return}
  const o=supOrbs(w)[0];if(o){const[x,y]=tileXY(o.i);view.cx=x*TS+TS/2;view.cy=TOP+y*TS;clampView()}})}
function supAdd(L){if(!L.length)return;const m=$('mbox');const rows=m&&m.querySelectorAll(':scope > .row2');const last=rows&&rows[rows.length-1];if(!last)return;
 last.insertAdjacentHTML('beforebegin',supHtml(L));supWire(L)}
function supList(stage,on,got,T,sid,tn){const L=[];for(const c in stage.need)if(!on||(got[c]||0)<stage.need[c]-1e-6){const s=supStep(c,T,sid,tn);if(s)L.push(s)}
 if(!on)L.push(...supRare(stage.pay));return L}

const _gateWindow71=gateWindow;gateWindow=function(){_gateWindow71();const G=S.gate;if(gateIsOpen())return;const st=GATE_STAGES[G.stage];if(!st)return;const e=gateAt();
 supAdd(supList(st,G.on,G.got||{},0,e?e.g.id:null,'Gate'))};
const _megaWindow71=megaWindow;megaWindow=function(t){_megaWindow71(t);const M=MEGAS[t],m=S.mp[t];if(!m||m.stage>=MEGA_N)return;const e=megaAt(t);
 supAdd(supList(M.stages[m.stage],m.on,m.got||{},M.pi,e?e.g.id:null,M.n))};
window.__SC.supply={supStep,supRare,supOrbs,get supLines(){return supLines}};

// ---------- progress on the map: above the Gate / a megaproject, one line per crystal ("Magma Crystal 320 / 800" + a bar, ✓ when in) ----------
function supPanel(g,i,lines,pulse){const sp=SPR[g.t],[x,y]=tileXY(i),n=BIG[g.t]?BIG[g.t].n:1,h=MEGAS[g.t]&&MEGAS[g.t].H?MEGAS[g.t].H:sp?sp.height:n*TS,cx=x*TS+n*TS/2,top=TOP+(y+1)*TS-h-4;
 wx.save();wx.font='bold 8px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='left';wx.textBaseline='middle';
 const W=Math.max(70,...lines.map(l=>wx.measureText(l.t).width+(l.bar!==undefined?0:0)))+10,rh=l=>l.bar!==undefined?14:11,H=lines.reduce((a,l)=>a+rh(l),0)+4;let Y=Math.round(top-H),X=Math.round(cx-W/2);
 wx.fillStyle='rgba(5,8,16,.86)';wx.fillRect(X,Y,W,H);wx.fillStyle=pulse?`rgba(125,211,252,${(.5+.3*Math.sin(wt*4)).toFixed(2)})`:'rgba(125,211,252,.5)';wx.fillRect(X,Y,W,1);Y+=2;
 for(const l of lines){wx.fillStyle=l.c||'#e2e8f0';wx.fillText(l.t,X+5,Y+5);if(l.bar!==undefined){wx.fillStyle='rgba(148,163,184,.25)';wx.fillRect(X+5,Y+10,W-10,2);wx.fillStyle=l.bar>=1?'#4ade80':'#38bdf8';wx.fillRect(X+5,Y+10,Math.round((W-10)*Math.min(1,l.bar)),2)}Y+=rh(l)}
 wx.restore()}
function supLines(need,got,stage,nm){const L=[{t:`${nm} · stage ${stage}`,c:'#94A3B8'}];for(const k in need){const a=Math.min(need[k],got[k]||0),done=a>=need[k]-1e-6;
  L.push(done?{t:`✓ ${RN[k]} ${fmt(need[k])}`,c:'#4ade80',bar:1}:{t:`${RN[k]} ${fmt(Math.floor(a))} / ${fmt(need[k])}`,bar:a/need[k]})}return L}
const _drawV71=drawV35;drawV35=function(pi){_drawV71(pi);
 if(pi===0&&S.gate&&!gateIsOpen()){const e=gateAt(),G=S.gate,st=GATE_STAGES[G.stage];if(e&&st){if(G.on)supPanel(e.g,e.i,supLines(st.need,G.got||{},G.stage+1,'Warp Gate'));else supPanel(e.g,e.i,[{t:`Warp Gate · stage ${G.stage+1} ready to start`,c:'#fde68a'}],1)}}
 for(const t in MEGAS){if(MEGAS[t].pi!==pi)continue;const m=S.mp&&S.mp[t];if(!m||m.stage>=MEGA_N)continue;const e=megaAt(t);if(!e)continue;const st=MEGAS[t].stages[m.stage];
  if(m.on)supPanel(e.g,e.i,supLines(st.need,m.got||{},m.stage+1,MEGAS[t].n));else supPanel(e.g,e.i,[{t:`${MEGAS[t].n} · stage ${m.stage+1} ready to start`,c:'#fde68a'}],1)}};
