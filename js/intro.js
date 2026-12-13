// ================= INTRO SCENE =================
// A short pixel-art opening before the start screen: a floating asteroid outpost rises into view,
// the portal ignites, a colony ship lands, then the title and Start button appear. Tap to skip.
(function(){
const cv=document.getElementById('introCv'),x=cv.getContext('2d'),ui=document.getElementById('startUI'),cr=document.getElementById('credit');
let W=0,H=0,sc=3,t=0,tl=0,begun=false,last=performance.now(),run=true,shown=false,stars=[],dust=[],shoot=null;
const SHOW_AT=5.2;
function size(){sc=Math.max(2,Math.round(Math.min(innerWidth/120,innerHeight/(innerWidth>innerHeight?185:150))));W=Math.ceil(innerWidth/sc);H=Math.ceil(innerHeight/sc);cv.width=W;cv.height=H;
 stars=Array.from({length:Math.round(W*H/90)},(_,i)=>({x:Math.random()*W,y:Math.random()*H,b:Math.random(),p:Math.random()*6,c:Math.random()<.12?'#ffd9a0':Math.random()<.2?'#a8e8ff':'#dfe6ff'}))}
addEventListener('resize',size);size();
const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),w,h)};
const ease=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);
const hsh=n=>{n=Math.sin(n*127.1)*43758.5453;return n-Math.floor(n)};
function glow(cx,cy,r,col,a){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col.replace('A',a));g.addColorStop(1,col.replace('A',0));x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}
// ---- the floating island ----
function island(ox,oy){
 // underside: jagged rock narrowing downwards
 for(let y=0;y<30;y++){const hw=46*(1-y/34)-(hsh(y*3.1)*4);const sh=y<4?'#3a3d4e':y<14?'#2d3040':'#23252f';R(ox-hw,oy+y,hw*2,1,sh);if(y%5===2){R(ox-hw+3+hsh(y)*20,oy+y,3,1,'#1a1b24');R(ox+hw-10-hsh(y+9)*20,oy+y,2,1,'#3f4354')}}
 R(ox+10,oy+16,2,2,'#7fe9ff');R(ox-20,oy+10,1,1,'#7fe9ff');
 // dangling cables
 x.strokeStyle='#1b1d28';x.lineWidth=1;x.beginPath();x.moveTo(ox-30,oy+6);x.quadraticCurveTo(ox-36,oy+22,ox-24,oy+26);x.moveTo(ox+34,oy+4);x.quadraticCurveTo(ox+42,oy+20,ox+30,oy+24);x.stroke();
 // top surface (flattened ellipse)
 for(let y=-17;y<=17;y++){const k=1-(y/17.5)**2;if(k<=0)continue;const hw=Math.sqrt(k)*48+(hsh(y+40)-.5)*2;R(ox-hw,oy+y-6,hw*2,1,y<-14?'#5d6276':y>14?'#3c4052':'#4a4e60')}
 for(let i=0;i<40;i++){const a=hsh(i*7.3)*Math.PI*2,r=Math.sqrt(hsh(i*3.7))*0.9,px=ox+Math.cos(a)*44*r,py=oy-6+Math.sin(a)*15*r;R(px,py,1,1,hsh(i)<.5?'#585d71':'#3f4354')}
 [[-34,4,5],[22,6,6],[-6,8,4],[30,-12,3]].forEach(([a,b,s])=>{R(ox+a-s/2,oy+b-6,s,2,'#353848');R(ox+a-s/2+1,oy+b-4,s-1,1,'#585d71')});
}
// ---- buildings on the island ----
function hab(px,py){R(px,py,20,10,'#e6ecf7');R(px,py,20,1,'#ffffff');R(px+18,py,2,10,'#b9c3d6');R(px-1,py+1,1,8,'#3a6fd0');R(px+20,py+1,1,8,'#3a6fd0');R(px+3,py+3,3,3,'#4fd6ff');R(px+8,py+3,3,3,'#4fd6ff');R(px+13,py+3,3,3,'#4fd6ff');R(px+2,py+10,16,2,'#5a6178');R(px+5,py-5,1,5,'#9aa6bb');R(px+5,py-6,1,1,(t*2|0)%2?'#7fe9ff':'#2a6a80');R(px+15,py+7,3,1,'#ffd447')}
function solar(px,py){R(px+6,py+7,2,5,'#8a93a8');R(px,py,14,8,'#22408f');for(let i=0;i<14;i+=4)R(px+i,py,1,8,'#5f8cff');R(px,py+3,14,1,'#5f8cff');R(px,py,14,1,'#8fb0ff');const gx=(t*8)%26;if(gx<14)R(px+gx,py+1,1,6,'rgba(255,255,255,.5)')}
function dish(px,py){R(px+3,py+6,3,6,'#9aa6bb');R(px,py,9,5,'#cfd6e4');R(px+1,py+1,7,3,'#e8edf5');R(px+4,py-3,1,4,'#9aa6bb');R(px+4,py-4,1,1,(t*3|0)%2?'#7fe9ff':'#2a6a80')}
function batt(px,py){[0,6].forEach(d=>{R(px+d,py,5,8,'#2d7f95');R(px+d+1,py+1,1,6,'#7fe9ff');R(px+d,py-1,5,1,'#9aa6bb');R(px+d+1,py+5-((t*2+d)|0)%4,3,1,'#bff6ff')})}
function portal(px,py,on){
 const a=on*(.75+.25*Math.sin(t*3));
 if(on>0){glow(px,py-24,46,'rgba(70,224,240,A)',.35*on);glow(px,py-24,18,'rgba(190,250,255,A)',.5*a)}
 // legs and base
 R(px-14,py-4,28,6,'#3d4258');R(px-14,py-4,28,1,'#5a6178');R(px-18,py,6,5,'#2d3040');R(px+12,py,6,5,'#2d3040');R(px-10,py-1,3,2,'#ffd447');R(px+7,py-1,3,2,'#ffd447');
 // pillars
 R(px-11,py-38,4,34,'#4a5168');R(px+7,py-38,4,34,'#4a5168');R(px-11,py-38,1,34,'#6f7a90');R(px+10,py-38,1,34,'#33384a');
 // energy column
 R(px-6,py-38,12,34,on>0?`rgba(70,224,240,${(.35+.4*a).toFixed(2)})`:'#1a2a36');
 if(on>0){R(px-2,py-38,4,34,`rgba(220,255,255,${(.5+.5*a).toFixed(2)})`);for(let i=0;i<4;i++){const yy=py-6-((t*22+i*9)%32);R(px-4+((i*5)%8),yy,1,2,'#e8ffff')}}
 // top ring
 R(px-15,py-44,30,6,'#5a6178');R(px-15,py-44,30,1,'#8f99ad');R(px-9,py-46,18,2,'#4a5168');R(px-7,py-43,14,3,on>0?`rgba(190,250,255,${(.6+.4*a).toFixed(2)})`:'#2a3a46');
 R(px-14,py-41,2,2,'#ffd447');R(px+12,py-41,2,2,'#ffd447');
}
function ship(px,py,flame,tilt){R(px,py,12,4,'#eef2ff');R(px+2,py-2,7,2,'#eef2ff');R(px+4,py-2,3,2,'#4fd6ff');R(px,py+3,12,1,'#b9c3d6');R(px-2,py+1,2,3,'#ff6b6b');R(px+12,py+1,2,3,'#ff6b6b');
 if(flame>0){const f=(t*30|0)%2;R(px+4,py+4,4,1+Math.round(flame*3)+f,'#ffb347');R(px+5,py+4,2,1+Math.round(flame*2),'#fff3a6')}}
// ---- frame ----
function frame(){const k=tl;x.fillStyle='#060814';x.fillRect(0,0,W,H);
 // nebula + stars
 glow(W*.2,H*.18,W*.6,'rgba(110,60,200,A)',.18);glow(W*.85,H*.7,W*.5,'rgba(40,120,200,A)',.12);
 const sa=begun?Math.max(.55,ease(k/1.2)):.55;for(const s of stars){const tw=.45+.55*Math.sin(t*1.6+s.p);x.globalAlpha=sa*tw*(.4+.6*s.b);R(s.x,s.y,1,1,s.c)}x.globalAlpha=1;
 if(!shoot&&Math.random()<.006&&k>SHOW_AT)shoot={x:Math.random()*W*.7,y:Math.random()*H*.3,l:1};
 if(shoot){for(let i=0;i<8;i++){x.globalAlpha=shoot.l*(1-i/8);R(shoot.x-i*2,shoot.y-i,1,1,'#ffffff')}x.globalAlpha=1;shoot.x+=2.2;shoot.y+=1.1;shoot.l-=.03;if(shoot.l<=0)shoot=null}
 // island rises into place, then floats
 const cx=W/2,cy=Math.round(H*(W>H?.3:.4)),rise=begun?ease((k-.4)/2):0,oy=cy+(1-rise)*(H*1.2)+Math.round(Math.sin(t*1.1)*2);
 glow(cx,oy,70,'rgba(168,106,26,A)',.22*rise);
 island(cx,oy);
 const on=ease((k-2.4)/.8);
 dish(cx+22,oy-26);
 hab(cx-40,oy-18);
 portal(cx,oy-4,on);
 batt(cx+22,oy-4);
 solar(cx+30,oy-16);
 // cables
 if(rise>.9){x.strokeStyle='#c99a3d';x.beginPath();x.moveTo(cx-20,oy-2);x.lineTo(cx-30,oy+2);x.moveTo(cx+14,oy-2);x.lineTo(cx+22,oy+2);x.stroke()}
 // colony ship: flies in from the left, lands on the pad next to the habitat
 const pad={x:cx-30,y:oy+2};R(pad.x-2,pad.y+4,16,2,'#2d3040');R(pad.x-2,pad.y+4,16,1,'#585d71');R(pad.x,pad.y+4,1,1,(t*3|0)%2?'#ff6b6b':'#5a2a2a');R(pad.x+11,pad.y+4,1,1,(t*3|0)%2?'#5a2a2a':'#ff6b6b');
 const s0=2.6,s1=4.6;
 if(k>s0){const p=Math.min(1,(k-s0)/(s1-s0)),e=ease(p),sx=-20+(pad.x-(-20))*e,sy=pad.y-50+50*Math.pow(e,1.6)-(1-e)*20*Math.sin(e*Math.PI);
  ship(sx,sy,p<1?1-p*.6:0);
  if(p>.9&&p<1&&Math.random()<.6)dust.push({x:pad.x+6+(Math.random()-.5)*10,y:pad.y+4,vx:(Math.random()-.5)*14,vy:-Math.random()*6,l:1})}
 for(const d of dust){d.x+=d.vx/60;d.y+=d.vy/60;d.vy+=6/60;d.l-=1/50;x.globalAlpha=Math.max(0,d.l)*.7;R(d.x,d.y,1,1,'#9aa0b5')}x.globalAlpha=1;dust=dust.filter(d=>d.l>0);
 // tiny colonist walks from the ship to the habitat after landing
 if(k>s1+.4){const w=Math.min(1,(k-s1-.4)/2.5),wx=pad.x+12-w*8+Math.min(0,0),wy=pad.y+1;if(w<1){R(wx,wy,2,3,'#ff9f43');R(wx,wy-2,2,2,'#eef2ff')}}
}
function loop(now){if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;if(begun)tl+=dt;frame();
 if(!shown&&tl>=SHOW_AT){shown=true;ui.classList.add('show');cr.classList.add('show')}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
// tap anywhere to skip to the end of the animation
// ---- intro music (Web Audio, needs a tap first) ----
let ig=null,relT=null;
function introMusic(){try{initAudio();if(!AC)return;if(AC.state==='suspended')AC.resume();window.__introMusic=true;
 ig=AC.createGain();ig.gain.value=1;ig.connect(musG);const T=AC.currentTime+.08;
 // low drone that swells as the island rises
 [45,52].forEach((n,j)=>{const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;o.type=j?'sawtooth':'sine';o.frequency.value=mf(n);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(j?.035:.13,T+2.4);g.gain.setValueAtTime(j?.035:.13,T+6);g.gain.linearRampToValueAtTime(0,T+8);o.connect(f).connect(g).connect(ig);o.start(T);o.stop(T+8.1)});
 // twinkles
 [[.3,88],[.8,84],[1.25,91],[1.7,86],[2.05,93]].forEach(([d,n])=>mosc('triangle',mf(n),T+d,.05,.004,.9,ig));
 // portal ignites: rising sweep + shimmering chord
 {const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(180,T+2.3);o.frequency.exponentialRampToValueAtTime(1400,T+3.1);g.gain.setValueAtTime(0,T+2.3);g.gain.linearRampToValueAtTime(.07,T+2.9);g.gain.exponentialRampToValueAtTime(.0008,T+3.4);o.connect(g).connect(ig);o.start(T+2.3);o.stop(T+3.5)}
 [69,72,76,81].forEach((n,i)=>{mosc('sine',mf(n),T+2.45+i*.03,.06,.02,2.6,ig);mosc('sine',mf(n)*2,T+2.45,.015,.01,1.2,ig)});
 // flight arpeggio while the ship comes in
 const arp=[57,64,69,72,65,69,72,77,60,64,67,72];arp.forEach((n,i)=>mosc('triangle',mf(n+12),T+2.6+i*.17,.05,.004,.35,ig));
 // landing thud
 {const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(140,T+4.6);o.frequency.exponentialRampToValueAtTime(40,T+4.85);g.gain.setValueAtTime(.22,T+4.6);g.gain.exponentialRampToValueAtTime(.0008,T+5);o.connect(g).connect(ig);o.start(T+4.6);o.stop(T+5.05)}
 titleChord(T+SHOW_AT,ig);
 relT=setTimeout(()=>{window.__introMusic=false},8000)}catch(e){window.__introMusic=false}}
function titleChord(at,dest){[72,76,79,84].forEach((n,i)=>{mosc('sine',mf(n),at+i*.09,.1,.005,1.8,dest);mosc('sine',mf(n)*2,at+i*.09,.025,.003,.6,dest)});mosc('sine',mf(48),at,.14,.02,2.2,dest)}
function skipMusic(){if(!ig||!AC)return;const n=AC.currentTime;ig.gain.cancelScheduledValues(n);ig.gain.setValueAtTime(ig.gain.value,n);ig.gain.linearRampToValueAtTime(0,n+.25);
 const g2=AC.createGain();g2.connect(musG);titleChord(n+.2,g2);clearTimeout(relT);relT=setTimeout(()=>{window.__introMusic=false},2600)}
const tb=document.getElementById('tapBegin');
document.getElementById('start').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;
 if(!begun){begun=true;tb.classList.add('hide');introMusic();return}
 if(tl<SHOW_AT){tl=SHOW_AT-.01;dust=[];skipMusic()}});
window.__introStop=()=>{run=false;clearTimeout(relT);if(window.__introMusic)setTimeout(()=>{window.__introMusic=false},1200)};
window.__intro={get t(){return tl},set t(v){begun=true;tb.classList.add('hide');tl=v}};
})();
