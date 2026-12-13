// ================= UI ICONS =================
const I={
 cr:'<circle cx="16" cy="16" r="12.5" fill="#ffd447" stroke="#c99a10" stroke-width="2"/><circle cx="16" cy="16" r="8" fill="none" stroke="#e6b422" stroke-width="1.2"/><path d="M16 10v12M13 13.5q0-2 3-2t3 2-3 2.5-3 2.5 3 2 3-2" stroke="#8a6200" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 mi:'<path d="M16 3L26.5 12L16 29L5.5 12Z" fill="#6fe6ff"/><path d="M5.5 12h21M16 3l-4.5 9L16 29l4.5-17z" fill="none" stroke="#d2f8ff" stroke-width="1"/>',
 fo:'<circle cx="16" cy="18.5" r="10.5" fill="#ff5a5f"/><circle cx="12" cy="15" r="2.5" fill="#ff9599"/><path d="M16 9Q18 3 23.5 4Q21.5 9.5 16 9Z" fill="#4fd67a"/>',
 ox:'<circle cx="12" cy="18.5" r="8.5" fill="#9fe2ff"/><circle cx="22.5" cy="10.5" r="5.2" fill="#c9f2ff"/><circle cx="23.5" cy="23.5" r="3.6" fill="#c9f2ff"/><circle cx="9.5" cy="15.5" r="2.4" fill="#fff" opacity=".7"/>',
 rs:'<path d="M13 4h6v8l7 13a2 2 0 0 1-1.8 3H7.8A2 2 0 0 1 6 25l7-13z" fill="#7cff9e"/><rect x="12" y="3" width="8" height="2" rx="1" fill="#c9ffd6"/>',
 he:'<circle cx="16" cy="16" r="11.5" fill="#ff9f43"/><circle cx="12" cy="12" r="3.2" fill="#ffd2a1"/>',
 rm:'<path d="M4 19l6-8h17l-6 8z" fill="#d6dce8"/><path d="M4 19h17v6H4z" fill="#9aa4ba"/><path d="M21 19l6-8v6l-6 8z" fill="#6f7a90"/>',
 ice:'<path d="M16 3l11 6v14l-11 6-11-6V9z" fill="#bfe6ff"/><path d="M16 3l11 6-11 6-11-6z" fill="#eefaff"/><path d="M16 15v14" stroke="#7fb6d6" stroke-width="1.2"/>',
 mag:'<path d="M16 2l8 11-8 17-8-17z" fill="#ff5a3d"/><path d="M16 2l3 11-3 17-3-17z" fill="#ffb347"/>',
 bio:'<circle cx="16" cy="16" r="6" fill="#7cff9e"/><circle cx="8" cy="9" r="3" fill="#4fd67a"/><circle cx="24" cy="9" r="3" fill="#4fd67a"/><circle cx="8" cy="23" r="3" fill="#4fd67a"/><circle cx="24" cy="23" r="3" fill="#4fd67a"/>',
 pop:'<circle cx="16" cy="10" r="5.8" fill="#cfe0ff"/><path d="M5.5 28.5Q5.5 17 16 17Q26.5 17 26.5 28.5Z" fill="#8fb3ff"/>',
 en:'<path d="M18.5 2.5L6.5 18.5H15L13 29.5L25.5 13H17Z" fill="#ffe14d"/>',
 hap:'<circle cx="16" cy="16" r="12.5" fill="#ffd447"/><circle cx="11.8" cy="13" r="1.9" fill="#5a3b00"/><circle cx="20.2" cy="13" r="1.9" fill="#5a3b00"/><path d="M10 18.5Q16 24.5 22 18.5" stroke="#5a3b00" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
 jobs:'<rect x="5" y="11" width="22" height="16" rx="3" fill="#c9a46a"/><path d="M12 11V8a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3" stroke="#8a6a3a" stroke-width="2" fill="none"/><rect x="5" y="17" width="22" height="2" fill="#8a6a3a"/>',
 goal:'<circle cx="16" cy="16" r="12.5" fill="#ff5a6e"/><circle cx="16" cy="16" r="8.5" fill="#fff"/><circle cx="16" cy="16" r="4.5" fill="#ff5a6e"/><circle cx="16" cy="16" r="1.6" fill="#fff"/>',
 map:'<path d="M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3z" fill="#7fb4ff"/><path d="M11 4v21M21 7v21" stroke="#2c4a8a" stroke-width="1.4"/>',
 play:'<path d="M9 5l17 11L9 27z" fill="#e8edff"/>',
 ff:'<path d="M4 6l12 10L4 26zM16 6l12 10-12 10z" fill="#e8edff"/>',
 pause:'<rect x="8" y="6" width="5.5" height="20" rx="1.5" fill="#e8edff"/><rect x="18.5" y="6" width="5.5" height="20" rx="1.5" fill="#e8edff"/>',
 gear:'<path d="M16 4l2.4 2.6 3.5-.6.9 3.4 3.3 1.3-1 3.4 2 2.9-2.8 2.1.3 3.5-3.5.7-1.7 3.1-3.3-1.2L13.6 28l-2.4-2.6-3.5.6-.9-3.4-3.3-1.3 1-3.4-2-2.9 2.8-2.1-.3-3.5 3.5-.7L10.2 5.5l3.3 1.2z" fill="#aab6e6"/><circle cx="16" cy="16" r="4.5" fill="#10142e"/>',
 lock:'<rect x="7" y="14" width="18" height="14" rx="3" fill="#aab3c9"/><path d="M11 14v-3a5 5 0 0 1 10 0v3" stroke="#aab3c9" stroke-width="3" fill="none"/><circle cx="16" cy="20.5" r="2" fill="#4a5168"/>',
 star:'<path d="M16 2l4.2 9 9.8 1.1-7.3 6.6 2.1 9.7L16 23.5l-8.8 4.9 2.1-9.7L2 12.1l9.8-1.1z" fill="#ffd36b"/>',
 fire:'<path d="M16 3q8 7 8 15a8 8 0 0 1-16 0q0-5 4-8 0 4 3 5-2-6 1-12z" fill="#ff7a3d"/><path d="M16 17q4 3 4 6a4 4 0 0 1-8 0q0-3 4-6z" fill="#ffd447"/>',
 rocket:'<path d="M16 2.5Q22.5 9 21.3 19.5H10.7Q9.5 9 16 2.5Z" fill="#eef2ff"/><circle cx="16" cy="11" r="2.6" fill="#5fc8ff"/><path d="M10.9 15L6.5 21.5L11 20.5ZM21.1 15L25.5 21.5L21 20.5Z" fill="#ff6b6b"/><path d="M12.8 19.5Q16 30 19.2 19.5Z" fill="#ffb347"/>',
 scan:'<circle cx="16" cy="16" r="12" fill="none" stroke="#7dffb0" stroke-width="2"/><circle cx="16" cy="16" r="7" fill="none" stroke="#7dffb0" stroke-width="1.5" opacity=".6"/><path d="M16 16L26 9" stroke="#7dffb0" stroke-width="2.5" stroke-linecap="round"/><circle cx="21" cy="20" r="2" fill="#7dffb0"/>',
 target:'<circle cx="16" cy="16" r="10" fill="none" stroke="#e8edff" stroke-width="2.4"/><circle cx="16" cy="16" r="3" fill="#e8edff"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6" stroke="#e8edff" stroke-width="2.4" stroke-linecap="round"/>'
};
const ic=(n,cls)=>`<svg viewBox="0 0 32 32"${cls?` class="${cls}"`:''}>${I[n]||''}</svg>`;

// ================= DATA =================
const MW=20,TS=16,TOP=14,CLIFF=6;
const UNI=['rm','ice','mag','he','bio'];
const RN={cr:'Credits',mi:'Minerals',fo:'Food',ox:'Oxygen',rs:'Research',rm:'Rare Metals',ice:'Ice',mag:'Magma Crystals',he:'Helium-3',bio:'Bio-Spores'};
const PLANETS=[
 {id:'luna',n:'Luna',col:'#a7afc2',glow:'#8f9bc0',mod:{},cost:null,st:0,fac:1,u:null,d:'Your first home. Balanced, no surprises.',
  t:{a:'#5d6378',b:'#575c71',sp:['#6c7288','#4b5063','#646a80'],cliff:['#3e4255','#2c2f3e']},traits:[]},
 {id:'mars',n:'Mars',col:'#d2643a',glow:'#ff7a45',mod:{mine:1.5,drill:1.5,harv:1.5,quant:1.5,rmx:1.5,solar:.7,farm:.6},cost:{cr:3000,mi:400},st:2,fac:1.5,u:'rm',d:'Mining +50%, solar -30%, farms -40%. Source of Rare Metals.',
  t:{a:'#9a4a2c',b:'#90442a',sp:['#b25a36','#7a3622','#a5502f'],cliff:['#6a2e1b','#4a1f12']},
  traits:[['rich','Rich veins','Mining on Mars +25%'],['stable','Stable crust','No dust storms on Mars'],['ruins','Ancient ruins','One-time +200 research']]},
 {id:'europa',n:'Europa',col:'#bfe6ff',glow:'#7fd0ff',mod:{solar:0,oxy:2,farm:1.3},cost:{cr:15000,mi:2000},st:3,fac:2,u:'ice',d:'No sunlight, oxygen x2, farms +30%. Source of Ice.',
  t:{a:'#9fc7dd',b:'#97bfd6',sp:['#c9e6f5','#7fa9c2','#b3d6ea'],cliff:['#6f97b0','#4f7489']},
  traits:[['deep','Deep ice','Ice output +50%'],['warm','Warm vents','Farms on Europa +20%'],['ruins','Frozen ruins','One-time +300 research']]},
 {id:'io',n:'Io',col:'#e8c547',glow:'#ffcf4a',mod:{},cost:{cr:30000,mi:4000,rm:100},st:4,fac:2.5,u:'mag',d:'Volcanic: energy buildings +50%, but lava vents block some tiles. Source of Magma Crystals.',
  t:{a:'#3e3238',b:'#382d33',sp:['#d9c24a','#2a2228','#5a4a52'],cliff:['#2a2228','#1b1418']},
  traits:[['calm','Calm crust','No lava vents'],['hot','Hot core','Energy on Io +25% more'],['crys','Crystal fields','Magma Crystal output +50%']]},
 {id:'titan',n:'Titan',col:'#e0a84a',glow:'#ffb347',mod:{solar:.3},cost:{cr:60000,mi:8000,rs:800},st:4,fac:3,u:'he',d:'Thick haze (-70% solar). Source of Helium-3.',
  t:{a:'#8a6a34',b:'#826330',sp:['#a07c3e','#6b5226','#94733a'],cliff:['#5e4822','#433318']},
  traits:[['seas','Deep seas','Helium-3 output +50%'],['clear','Clear skies','Solar on Titan works at 70%'],['ruins','Sunken ruins','One-time +500 research']]},
 {id:'gaia',n:'Gaia',col:'#4fbf7a',glow:'#6fe39a',mod:{farm:1.5},cost:{cr:120000,mi:15000,ice:200,mag:150},st:5,fac:3.5,u:'bio',d:'A garden world: farms +50%, +10 happiness, housing +20%. Source of Bio-Spores.',
  t:{a:'#3f7d3a',b:'#3a7536',sp:['#5aa54f','#2f6129','#ffd447'],cliff:['#5a4026','#3d2a18']},
  traits:[['lush','Lush meadows','Farms on Gaia +30% more'],['kind','Gentle climate','+5 more happiness'],['spore','Spore blooms','Bio-Spore output +50%']]}
];
const B={
 hab:{n:'Habitat Pod',cost:{cr:60},cap:10,en:-1,st:0,d:'Houses 10 colonists.'},
 solar:{n:'Solar Array',cost:{cr:40},en:5,st:0,d:'Basic energy from sunlight.'},
 oxy:{n:'O2 Generator',cost:{cr:60},p:{ox:3},en:-1,jobs:2,st:0,d:'Produces breathable oxygen.'},
 farm:{n:'Hydro Farm',cost:{cr:60},p:{fo:3},en:-1,jobs:2,st:0,d:'Grows food.'},
 mine:{n:'Asteroid Mine',cost:{cr:80},p:{mi:1.2},en:-2,jobs:3,st:0,d:'Extracts minerals. Tier 1.'},
 market:{n:'Trade Hub',cost:{cr:150,mi:15},p:{cr:3},en:-1,jobs:3,hap:2,st:1,d:'Earns credits and lifts spirits.'},
 lab:{n:'Research Lab',cost:{cr:150,mi:20},p:{rs:.4},en:-2,jobs:3,st:1,d:'Produces research.'},
 park:{n:'Bio Dome Park',cost:{cr:120,mi:10},hap:6,en:-1,st:1,d:'A green escape. Boosts happiness.'},
 drill:{n:'Core Drill',cost:{cr:450,mi:40},p:{mi:4},en:-4,jobs:4,hap:-1,st:1,d:'Deep-crust mining. Minerals tier 2.'},
 reactor:{n:'Fusion Reactor',cost:{cr:600,mi:100},en:25,jobs:4,hap:-3,st:2,d:'Huge energy output.'},
 factory:{n:'Nano Factory',cost:{cr:400,mi:50},p:{cr:12,mi:-1.5},en:-3,jobs:6,hap:-2,st:2,d:'Turns minerals into credits.'},
 med:{n:'Med Bay',cost:{cr:350,mi:50},hap:8,en:-1,jobs:3,st:2,d:'Keeps colonists healthy and happy.'},
 cargo:{n:'Cargo Port',cost:{cr:500,mi:80},en:-2,jobs:3,st:2,noLuna:1,d:'Launches cargo rockets that ship this planet\'s unique resource home. Upgrades ship faster.'},
 rmx:{n:'Rare Metal Drill',cost:{cr:900,mi:120},p:{rm:.6},en:-4,jobs:4,st:2,pl:'mars',d:'Extracts Rare Metals. Mars only. Needs a Cargo Port to ship them.'},
 arc:{n:'Arcology',cost:{cr:1100,mi:180},cap:60,en:-4,st:3,d:'Mega-tower housing 60.'},
 port:{n:'Spaceport',cost:{cr:1800,mi:300,rm:20},p:{cr:28},hap:5,en:-5,jobs:10,st:3,d:'Interstellar trade hub.'},
 uni:{n:'Star Academy',cost:{cr:1500,mi:250,ice:20},p:{rs:3},hap:4,en:-4,jobs:8,st:3,d:'Advanced research.'},
 harv:{n:'Asteroid Harvester',cost:{cr:2800,mi:350,rm:40},p:{mi:15},en:-8,jobs:8,st:3,d:'Orbital ship that strips asteroids. Minerals tier 3.'},
 ice:{n:'Ice Harvester',cost:{cr:2000,mi:250},p:{ox:20,fo:8,ice:.6},en:-4,jobs:5,st:3,pl:'europa',d:'Melts ice into oxygen and water, and cuts Ice blocks. Europa only.'},
 terra:{n:'Terraformer',cost:{cr:4000,mi:600,ice:60},p:{ox:35,fo:35},en:-10,jobs:8,st:4,d:'Massive oxygen and food.'},
 spire:{n:'Sky Spire',cost:{cr:6000,mi:800,rm:60},cap:200,en:-8,st:4,d:'A gleaming tower housing 200.'},
 gex:{n:'Galactic Exchange',cost:{cr:12000,mi:1500,mag:40},p:{cr:60},hap:4,en:-8,jobs:14,st:4,d:'Trades across the system. Income tier 4.'},
 qins:{n:'Quantum Institute',cost:{cr:10000,mi:1500,ice:60},p:{rs:9},hap:3,en:-8,jobs:12,st:4,d:'Research tier 4.'},
 quant:{n:'Quantum Extractor',cost:{cr:9000,mi:1200,rs:300,mag:80},p:{mi:60},en:-25,jobs:12,st:4,d:'Pulls matter from folded space. Minerals tier 4.'},
 magx:{n:'Magma Tap',cost:{cr:8000,mi:1000},p:{mag:.5},en:10,jobs:8,st:4,pl:'io',d:'Taps lava for Magma Crystals and geothermal energy. Io only.'},
 he3:{n:'He-3 Extractor',cost:{cr:12000,mi:1500},p:{he:.5},en:-10,jobs:10,st:4,pl:'titan',d:'Siphons Helium-3 from Titan\'s seas. Titan only.'},
 ring:{n:'Orbital Ring',cost:{cr:25000,mi:3000,bio:80},cap:600,hap:5,en:-15,st:5,d:'A floating ring city housing 600.'},
 anti:{n:'Antimatter Plant',cost:{cr:30000,mi:4000,he:150},p:{he:-.3},en:250,jobs:12,hap:-4,st:5,d:'Burns Helium-3 for enormous power.'},
 biox:{n:'Spore Garden',cost:{cr:20000,mi:2000},p:{bio:.4,fo:15},en:-6,jobs:8,hap:3,st:5,pl:'gaia',d:'Cultivates Bio-Spores. Gaia only.'},
 dyson:{n:'Dyson Ring',cost:{cr:60000,mi:8000,rs:1500},en:800,hap:20,st:5,wonder:1,d:'A wonder of engineering around the sun.'},
 gate:{n:'Warp Gate',cost:{cr:250000,mi:40000,rs:6000,he:1500,bio:500,mag:300,ice:300,rm:300},hap:30,st:6,wonder:1,d:'Opens a path to the stars. Building it wins the game.'}
};
const LM=[0,1,1.8,2.8];
const STAGES=[
 {n:'Outpost',pop:0,rs:0},{n:'Colony',pop:40,rs:0},{n:'Settlement',pop:150,rs:40},{n:'Star City',pop:500,rs:200},
 {n:'Metropolis',pop:1500,rs:800},{n:'Interplanetary',pop:4000,rs:2500,pl:3},{n:'Galactic Hub',pop:10000,rs:8000,pl:6}
];
const EXP=[{size:8,cr:400,st:0},{size:10,cr:2500,st:2},{size:12,cr:8000,st:3},{size:14,cr:20000,st:4},{size:16,cr:50000,st:5},{size:20,cr:120000,st:6}];
const MINING=new Set(['mine','drill','harv','quant','rmx']);

// ================= PIXEL SPRITES =================
function spr(h,f,lights){const c=document.createElement('canvas');c.width=16;c.height=h;const x=c.getContext('2d');const r=(a,b,w,hh,col)=>{x.fillStyle=col;x.fillRect(a,b,w,hh)};f(r);c.lights=lights||[];return c}
const winL=(xs,y0,y1,step)=>{const L=[];for(let y=y0;y<y1;y+=step)xs.forEach(([x,w])=>L.push([x,y,w,1]));return L};
const SPR={
 hab:spr(16,r=>{r(0,14,16,2,'#2a3a66');r(3,5,10,1,'#9cc4ff');r(2,6,12,2,'#7fb0ff');r(1,8,14,3,'#6a9cf0');r(4,6,3,1,'#d4e6ff');r(1,11,14,3,'#4a6fb5');r(12,8,2,6,'#3d5e9e');r(7,11,2,3,'#1b2a55');r(3,9,2,1,'#fff3a6');r(10,9,2,1,'#fff3a6')},[[3,9,2,1],[10,9,2,1],[7,11,2,1]]),
 solar:spr(14,r=>{r(5,13,6,1,'#5a6178');r(7,9,2,4,'#9aa3b5');r(1,2,14,7,'#2a5bd7');r(1,2,14,1,'#5f8cff');r(1,5,14,1,'#7fa8ff');r(5,2,1,7,'#7fa8ff');r(10,2,1,7,'#7fa8ff');r(1,8,14,1,'#16337a')}),
 oxy:spr(18,r=>{r(3,16,10,2,'#2a3a55');r(5,3,6,1,'#5fd3ff');r(4,4,8,11,'#5fd3ff');r(5,15,6,1,'#3a9cc4');r(10,4,2,11,'#3aaee0');r(5,5,1,8,'#c9f2ff');r(7,1,2,2,'#9aa6bb');r(6,9,4,2,'#0b4a66');r(12,10,2,1,'#9aa6bb')},[[6,9,4,2]]),
 farm:spr(16,r=>{r(0,14,16,2,'#3d2a1a');r(2,4,12,1,'#d6fff0');r(1,5,14,1,'#c9e8d8');r(1,6,14,7,'#2f6b55');r(2,6,1,5,'#9fe8c4');r(3,9,2,3,'#62e386');r(7,8,2,4,'#46c46a');r(11,9,2,3,'#62e386');r(1,13,14,1,'#6b4a2f')}),
 mine:spr(16,r=>{r(1,14,14,2,'#4a4038');r(2,8,12,6,'#8a7a6a');r(4,6,8,2,'#9c8b78');r(6,5,4,1,'#ad9b86');r(10,8,4,6,'#6f6153');r(6,10,2,2,'#7ef0ff');r(4,12,1,1,'#7ef0ff');r(11,1,1,6,'#c9a46a');r(9,1,5,1,'#d6dbe8');r(13,2,1,1,'#d6dbe8')}),
 drill:spr(24,r=>{r(2,21,12,3,'#6d6458');r(2,21,12,1,'#8a8073');r(5,2,6,14,'#b8c2d6');r(9,2,2,14,'#8f99ad');r(5,6,6,1,'#6f7a90');r(5,10,6,1,'#6f7a90');r(7,0,2,2,'#ff5a5f');r(6,16,4,3,'#ffb347');r(7,19,2,2,'#e08a2a')},[[7,0,2,2]]),
 harv:spr(22,r=>{r(3,20,10,2,'#4a4038');r(4,18,8,2,'#8a7a6a');r(5,8,6,10,'rgba(126,240,255,.3)');r(1,4,14,3,'#c7cfe0');r(4,2,8,2,'#7fd8ff');r(1,7,14,1,'#8f99ad');r(2,5,1,1,'#ffd447');r(13,5,1,1,'#ffd447')},[[2,5,1,1],[13,5,1,1]]),
 quant:spr(24,r=>{r(2,20,12,4,'#2a2c44');r(4,14,8,6,'#3d3f5c');r(4,14,8,1,'#5a5d80');r(2,13,12,1,'#7ef0ff');r(6,2,4,2,'#e0ccff');r(5,4,6,6,'#9b6dff');r(6,10,4,2,'#7a4fe0');r(7,4,2,6,'#e0ccff')},[[7,5,2,4]]),
 market:spr(18,r=>{r(1,15,14,3,'#5a4a3a');r(2,7,12,8,'#f0c36b');r(2,7,12,1,'#c99a3d');for(let i=0;i<7;i++)r(1+i*2,4,2,3,i%2?'#ffffff':'#ff6f86');r(2,11,12,1,'#a8742a');r(4,9,2,2,'#ff5a5f');r(7,9,2,2,'#7cff9e');r(10,9,2,2,'#5fd3ff')},[[3,12,10,1]]),
 lab:spr(20,r=>{r(1,17,14,3,'#4a5168');r(2,8,12,9,'#e2e9ff');r(11,8,3,9,'#b8c2d6');r(1,7,14,1,'#9aa6bb');r(5,4,6,3,'#7cff9e');r(6,3,4,1,'#7cff9e');r(6,4,1,1,'#d4ffe0');r(4,10,2,2,'#6dff95');r(8,10,2,2,'#6dff95');r(7,14,2,3,'#3d4f8f')},[[4,10,2,2],[8,10,2,2],[5,4,6,3]]),
 park:spr(18,r=>{r(0,15,16,3,'#2f6b3a');r(7,10,2,5,'#7a5532');r(5,3,6,1,'#3fc46a');r(4,4,8,6,'#3fc46a');r(3,6,10,3,'#3fc46a');r(9,6,3,4,'#2fa357');r(5,4,2,2,'#7ae89a');r(1,12,4,3,'#2fa357');r(11,12,4,3,'#55dc80');r(3,15,1,1,'#ff9cec');r(12,16,1,1,'#ffd447');r(8,16,1,1,'#ffffff')}),
 reactor:spr(22,r=>{r(1,18,14,4,'#4a5168');r(3,6,10,12,'#cfd6e4');r(2,4,12,2,'#e8edf5');r(10,6,3,12,'#9aa6bd');r(3,10,10,1,'#ff6b6b');r(6,13,4,3,'#7ef0ff')},[[6,13,4,3]]),
 factory:spr(20,r=>{r(0,17,16,3,'#3d4258');r(1,8,14,9,'#9aa6bd');r(1,6,4,2,'#cfd6e4');r(6,6,4,2,'#cfd6e4');r(11,6,4,2,'#cfd6e4');r(11,1,3,5,'#7b849b');r(11,1,3,1,'#5a6178');r(3,11,2,2,'#ffd86b');r(7,11,2,2,'#ffd86b');r(11,11,2,2,'#ffd86b');r(1,15,14,2,'#6f7a90')},[[3,11,2,2],[7,11,2,2],[11,11,2,2]]),
 med:spr(18,r=>{r(1,16,14,2,'#4a5168');r(2,6,12,10,'#f2f5ff');r(11,6,3,10,'#c9d0e6');r(1,5,14,1,'#ff4d6a');r(7,7,2,6,'#ff4d6a');r(5,9,6,2,'#ff4d6a');r(7,13,2,3,'#5fc8ff')},[[7,13,2,3],[7,7,2,6]]),
 cargo:spr(24,r=>{r(0,21,16,3,'#3d4258');r(2,18,12,3,'#5a6178');r(2,18,12,1,'#7b849b');r(1,15,4,3,'#c9a46a');r(1,15,4,1,'#e0c08a');r(2,12,3,3,'#a8844a');r(8,6,3,12,'#eef2ff');r(10,6,1,12,'#c9d0e6');r(9,4,1,2,'#ff6b6b');r(7,15,1,3,'#ff9f43');r(11,15,1,3,'#ff9f43');r(9,8,1,1,'#5fc8ff');r(14,3,1,15,'#9aa6bb');r(11,3,4,1,'#9aa6bb')},[[9,8,1,1],[14,3,1,1]]),
 rmx:spr(22,r=>{r(1,19,14,3,'#4a2a20');r(2,13,12,6,'#7a3622');r(3,12,10,1,'#a5502f');r(4,3,2,10,'#9aa6bb');r(10,3,2,10,'#9aa6bb');r(4,3,8,2,'#c0c7d6');r(7,6,2,8,'#d6dce8');r(3,15,3,2,'#e0e6f0');r(10,16,3,2,'#e0e6f0');r(7,1,2,2,'#ffd447')},[[7,1,2,2]]),
 arc:spr(28,r=>{r(0,25,16,3,'#3d4258');r(1,12,4,13,'#6f86c9');r(5,3,6,22,'#93a8ea');r(11,8,4,17,'#5c72b5');r(9,3,2,22,'#7b90d6');r(8,0,1,3,'#cfd6e4');for(let y=5;y<23;y+=3){r(6,y,1,1,'#fff3a6');r(8,y,1,1,'#fff3a6')}for(let y=14;y<23;y+=3)r(2,y,2,1,'#fff3a6');for(let y=10;y<23;y+=3)r(12,y,2,1,'#fff3a6')},winL([[6,1],[8,1]],5,23,3).concat(winL([[2,2]],14,23,3),winL([[12,2]],10,23,3))),
 port:spr(26,r=>{r(0,23,16,3,'#3d4258');r(1,20,14,3,'#5a6178');r(1,20,14,1,'#7b849b');r(13,4,2,16,'#9aa6bb');r(10,8,3,1,'#9aa6bb');r(6,2,4,14,'#eef2ff');r(9,2,1,14,'#c9d0e6');r(7,0,2,2,'#ff6b6b');r(7,5,2,2,'#5fc8ff');r(4,13,2,4,'#ff6b6b');r(10,13,2,4,'#ff6b6b');r(6,16,4,1,'#9aa6bb')},[[7,5,2,2],[13,4,2,1]]),
 uni:spr(22,r=>{r(0,18,16,4,'#3d4258');r(6,3,4,1,'#4459a6');r(4,4,8,1,'#4459a6');r(2,5,12,1,'#4459a6');r(2,6,12,1,'#cfd6e4');r(3,7,2,9,'#e2e9ff');r(7,7,2,9,'#e2e9ff');r(11,7,2,9,'#e2e9ff');r(5,7,2,9,'#3d4f8f');r(9,7,2,9,'#3d4f8f');r(2,16,12,1,'#b8c2d6');r(1,17,14,1,'#9aa6bb')},[[5,9,2,5],[9,9,2,5]]),
 ice:spr(20,r=>{r(1,16,14,4,'#7fb6d6');r(2,12,12,4,'#d4f2ff');r(4,10,8,2,'#bfe6ff');r(3,13,3,1,'#ffffff');r(5,2,1,10,'#9aa6bb');r(10,2,1,10,'#9aa6bb');r(5,4,6,1,'#9aa6bb');r(5,8,6,1,'#9aa6bb');r(6,5,4,3,'#5fb7e0')},[[6,5,4,3]]),
 terra:spr(24,r=>{r(1,20,14,4,'#3d4258');r(3,18,10,2,'#5a6178');r(7,14,2,4,'#9aa6bb');r(5,2,6,1,'#3f8cff');r(3,3,10,2,'#3f8cff');r(2,5,12,6,'#3f8cff');r(3,11,10,2,'#3f8cff');r(5,13,6,1,'#3f8cff');r(4,5,3,2,'#4fd67a');r(8,8,4,2,'#4fd67a');r(5,10,2,1,'#4fd67a');r(4,3,2,1,'#bfe0ff');r(11,6,2,5,'#2f6fd6')}),
 spire:spr(32,r=>{r(0,29,16,3,'#3d4258');r(3,10,10,19,'#7fa0e6');r(10,10,3,19,'#5e7cc4');r(5,4,6,6,'#9db8f5');r(9,4,2,6,'#7b96d8');r(7,0,2,4,'#cfd6e4');r(2,18,12,1,'#e2e9ff');for(let y=12;y<28;y+=3){r(4,y,1,1,'#fff3a6');r(6,y,1,1,'#fff3a6');r(8,y,1,1,'#fff3a6')}r(6,6,1,1,'#fff3a6');r(8,6,1,1,'#fff3a6')},winL([[4,1],[6,1],[8,1]],12,28,3).concat([[6,6,1,1],[8,6,1,1],[7,0,2,1]])),
 gex:spr(24,r=>{r(0,21,16,3,'#3d4258');r(2,8,12,13,'#e8d18a');r(11,8,3,13,'#c0a25a');r(3,10,1,10,'#fff3d0');r(6,10,1,10,'#fff3d0');r(9,10,1,10,'#fff3d0');r(1,7,14,1,'#a8742a');r(6,1,4,4,'#ffd447');r(7,2,2,2,'#c99a10')},[[4,12,2,6],[7,12,2,6]]),
 qins:spr(24,r=>{r(0,21,16,3,'#3d4258');r(2,12,12,9,'#cfd6e4');r(11,12,3,9,'#9aa6bd');r(4,6,8,6,'#7a4fe0');r(5,5,6,1,'#7a4fe0');r(7,5,2,6,'#e0ccff');r(9,3,4,2,'#9aa6bb');r(4,15,2,2,'#b48cff');r(8,15,2,2,'#b48cff');r(7,18,2,3,'#3d4f8f')},[[4,15,2,2],[8,15,2,2],[7,5,2,6]]),
 magx:spr(22,r=>{r(1,18,14,4,'#2a2228');r(3,15,10,3,'#ff5a3d');r(4,16,8,1,'#ffd447');r(7,4,2,11,'#7b849b');r(4,6,8,5,'#9aa6bb');r(4,6,8,1,'#cfd6e4');r(6,8,4,2,'#ff7a3d')},[[6,8,4,2],[4,16,8,1]]),
 he3:spr(22,r=>{r(2,18,12,4,'#5a4a2a');r(6,2,4,11,'#c9a46a');r(6,5,4,1,'#8a6a3a');r(6,9,4,1,'#8a6a3a');r(5,12,6,1,'#ff9f43');r(4,13,8,5,'#ff9f43');r(10,13,2,5,'#d97a1f');r(5,14,2,1,'#ffd2a1')},[[5,14,2,1]]),
 ring:spr(26,r=>{r(0,23,16,3,'#3d4258');r(7,14,2,9,'#9aa6bb');const c='#b8c2d6';r(2,4,12,2,c);r(1,6,2,6,c);r(13,6,2,6,c);r(2,12,12,2,c);r(3,6,10,6,'#1b2140');r(7,8,2,2,'#7fd8ff');[3,6,9,12].forEach(x=>{r(x,4,1,1,'#fff3a6');r(x,13,1,1,'#fff3a6')})},[[3,4,1,1],[6,4,1,1],[9,4,1,1],[12,4,1,1],[3,13,1,1],[6,13,1,1],[9,13,1,1],[12,13,1,1],[7,8,2,2]]),
 anti:spr(22,r=>{r(1,18,14,4,'#1b1430');r(2,8,12,10,'#2a1f4a');r(11,8,3,10,'#1b1430');r(3,4,10,2,'#ff4fd8');r(2,6,2,2,'#ff4fd8');r(12,6,2,2,'#ff4fd8');r(6,10,4,4,'#ff4fd8');r(7,11,2,2,'#ffffff')},[[6,10,4,4]]),
 biox:spr(18,r=>{r(0,15,16,3,'#2f6b3a');r(2,4,12,1,'#d6fff0');r(1,5,14,8,'#245c3a');r(2,5,1,6,'#7fd0a8');r(3,8,2,2,'#7cff9e');r(7,6,2,2,'#7cff9e');r(11,9,2,2,'#7cff9e');r(5,11,2,1,'#c9ffd6');r(1,13,14,2,'#6b4a2f')},[[3,8,2,2],[7,6,2,2],[11,9,2,2]]),
 dyson:spr(26,r=>{r(2,20,12,6,'#3d4258');r(6,14,4,6,'#9aa6bb');r(5,6,6,6,'#ffd447');r(6,5,4,8,'#ffd447');r(4,7,8,4,'#ffd447');r(7,8,2,2,'#fff3a6')},[[5,6,6,6]]),
 gate:spr(28,r=>{r(0,24,16,4,'#3d4258');r(1,19,3,5,'#7b849b');r(12,19,3,5,'#7b849b');r(5,3,6,14,'#5a2fd6');r(4,5,8,10,'#5a2fd6');const c='#b48cff';r(5,1,6,2,c);r(3,3,2,2,c);r(11,3,2,2,c);r(2,5,2,10,c);r(12,5,2,10,c);r(3,15,2,2,c);r(11,15,2,2,c);r(5,17,6,2,c);r(7,8,2,4,'#e0ccff')},[[7,8,2,4]])
};
// 3.1 shading pass: outline + light from the top-left, so sprites have depth
function shadeSprite(c){const x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H),p=d.data,A=(i,j)=>i<0||j<0||i>=W||j>=H?0:p[(j*W+i)*4+3];
 const src=new Uint8ClampedArray(p);const a=(i,j)=>i<0||j<0||i>=W||j>=H?0:src[(j*W+i)*4+3];
 let minY=H;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(a(i,j)>200&&j<minY)minY=j;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=(j*W+i)*4;
  if(src[o+3]<40){if(a(i-1,j)>200||a(i+1,j)>200||a(i,j-1)>200||a(i,j+1)>200){p[o]=12;p[o+1]=14;p[o+2]=30;p[o+3]=150}continue}
  if(src[o+3]<200)continue;
  let k=1;const edgeL=a(i-1,j)<40,edgeT=a(i,j-1)<40,edgeR=a(i+1,j)<40,edgeB=a(i,j+1)<40;
  if(edgeT||edgeL)k=1.16;else if(edgeR||edgeB)k=.8;
  k*=1-.1*((i/W)*.6+((j-minY)/Math.max(1,H-minY))*.4);
  for(let q=0;q<3;q++)p[o+q]=Math.max(0,Math.min(255,k>1?src[o+q]+(255-src[o+q])*(k-1):src[o+q]*k))}
 x.putImageData(d,0,0)}
for(const k in SPR){const L=SPR[k].lights;shadeSprite(SPR[k]);SPR[k].lights=L}
// crystal deposit (seed for 3.5 mining)
const DEPO=spr(16,r=>{r(3,13,10,2,'rgba(0,0,0,.3)');r(5,7,3,7,'#7fe9ff');r(6,5,1,2,'#bff6ff');r(8,9,3,5,'#b48cff');r(9,8,1,1,'#e0ccff');r(4,11,2,3,'#5fc8ff');r(11,11,2,3,'#7fe9ff');r(5,8,1,3,'#e8fdff')});
const THUMB={};
const thumb=k=>THUMB[k]||(THUMB[k]=SPR[k].toDataURL());
const img=k=>`<img src="${thumb(k)}" alt="">`;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h01=n=>rng(n*7919+13)();
const TILES=PLANETS.map((pd,pi)=>[0,1,2,3].map(v=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),R=rng(pi*100+v+1);x.fillStyle=v%2?pd.t.b:pd.t.a;x.fillRect(0,0,16,16);for(let k=0;k<22;k++){x.fillStyle=pd.t.sp[Math.floor(R()*3)];x.fillRect(Math.floor(R()*16),Math.floor(R()*16),1,1)}for(let k=0;k<5;k++){const a=Math.floor(R()*14),b=Math.floor(R()*14);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(a,b,2,1);x.fillStyle='rgba(0,0,0,.14)';x.fillRect(a,b+1,2,1)}if(v===1||v===2){const a=Math.floor(R()*10)+3,b=Math.floor(R()*10)+3;x.fillStyle='rgba(0,0,0,.16)';x.fillRect(a,b,3,2);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(a,b+2,3,1)}if(v===3){x.fillStyle=pd.t.sp[1];x.fillRect(Math.floor(R()*10)+2,Math.floor(R()*10)+2,2,1)}return c}));

