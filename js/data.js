// ================= UI ICONS =================
const I={
 cr:'<circle cx="16" cy="16" r="12.5" fill="#ffd447" stroke="#c99a10" stroke-width="2"/><circle cx="16" cy="16" r="8" fill="none" stroke="#e6b422" stroke-width="1.2"/><path d="M16 10v12M13 13.5q0-2 3-2t3 2-3 2.5-3 2.5 3 2 3-2" stroke="#8a6200" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 lq:'<path d="M16 2l7 6v15l-7 7-7-7V8z" fill="#e8ecff"/><path d="M16 2l7 6-7 4-7-4z" fill="#ffffff"/><path d="M16 12v18l7-7V8z" fill="#b6bfe8"/><path d="M12 14v9" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>',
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
// 3.5: tiles are 32 px. U = world px per old 16-px-art px (offsets written for 16 px tiles are multiplied by U)
const MW=40,MW0=20,TS=32,U=TS/16,TOP=14*U,CLIFF=6*U;
// Stage 6b: the grid is 40 wide (open map). Things placed by tile number before (Io's vents, terrain looks) use the
// old 20-wide number for the first 20x20 tiles, so they stay where they were: lk(i).
const lk=i=>{const x=i%MW,y=Math.floor(i/MW);return x<MW0&&y<MW0?y*MW0+x:100000+i};
const UNI=['lq','rm','ice','mag','he','bio'];
const RN={cr:'Credits',mi:'Minerals',fo:'Food',ox:'Oxygen',rs:'Research',lq:'Lunar Quartz',rm:'Rare Metals',ice:'Cryo Ice',mag:'Magma Crystals',he:'Helium-3',bio:'Bio-Spores'};
const PLANETS=[
 {id:'luna',n:'Luna',col:'#a7afc2',glow:'#8f9bc0',mod:{},cost:null,st:0,fac:1,u:'lq',d:'Your first home. Balanced, no surprises. Source of Lunar Quartz.',
  t:{a:'#5d6378',b:'#575c71',sp:['#6c7288','#4b5063','#646a80'],cliff:['#3e4255','#2c2f3e']},traits:[]},
 {id:'mars',n:'Mars',col:'#d2643a',glow:'#ff7a45',mod:{mine:1.5,drill:1.5,harv:1.5,quant:1.5,rmx:1.5,solar:.7,farm:.6},cost:{cr:3000,mi:400},st:2,fac:1.5,u:'rm',d:'Mining +50%, solar -30%, farms -40%. Source of Rare Metals.',
  t:{a:'#9a4a2c',b:'#90442a',sp:['#b25a36','#7a3622','#a5502f'],cliff:['#6a2e1b','#4a1f12']},
  traits:[['rich','Rich veins','Mining on Mars +25%'],['stable','Stable crust','No dust storms on Mars'],['ruins','Ancient ruins','One-time +200 research']]},
 {id:'europa',n:'Europa',col:'#bfe6ff',glow:'#7fd0ff',mod:{solar:0,oxy:2,farm:1.3},cost:{cr:8000,mi:1000},st:2,fac:2,u:'ice',d:'No sunlight, oxygen x2, farms +30%. Source of Cryo Ice.',
  t:{a:'#9fc7dd',b:'#97bfd6',sp:['#c9e6f5','#7fa9c2','#b3d6ea'],cliff:['#6f97b0','#4f7489']},
  traits:[['deep','Deep ice','Cryo Ice output +50%'],['warm','Warm vents','Farms on Europa +20%'],['ruins','Frozen ruins','One-time +300 research']]},
 {id:'io',n:'Io',col:'#e8c547',glow:'#ffcf4a',mod:{},cost:{cr:18000,mi:2500,rm:100},st:3,fac:2.5,u:'mag',d:'Volcanic: energy buildings +50%, but lava vents block some tiles. Source of Magma Crystals.',
  t:{a:'#3e3238',b:'#382d33',sp:['#d9c24a','#2a2228','#5a4a52'],cliff:['#2a2228','#1b1418']},
  traits:[['calm','Calm crust','No lava vents'],['hot','Hot core','Energy on Io +25% more'],['crys','Crystal fields','Magma Crystal output +50%']]},
 {id:'titan',n:'Titan',col:'#e0a84a',glow:'#ffb347',mod:{solar:.3},cost:{cr:25000,mi:3500,rs:400},st:3,fac:3,u:'he',d:'Thick haze (-70% solar). Source of Helium-3.',
  t:{a:'#8a6a34',b:'#826330',sp:['#a07c3e','#6b5226','#94733a'],cliff:['#5e4822','#433318']},
  traits:[['seas','Deep seas','Helium-3 output +50%'],['clear','Clear skies','Solar on Titan works at 70%'],['ruins','Sunken ruins','One-time +500 research']]},
 {id:'gaia',n:'Gaia',col:'#4fbf7a',glow:'#6fe39a',mod:{farm:1.5},cost:{cr:50000,mi:7000,ice:200,mag:150},st:4,fac:3.5,u:'bio',d:'A garden world: farms +50%, +10 happiness, housing +20%. Source of Bio-Spores.',
  t:{a:'#3f7d3a',b:'#3a7536',sp:['#5aa54f','#2f6129','#ffd447'],cliff:['#5a4026','#3d2a18']},
  traits:[['lush','Lush meadows','Farms on Gaia +30% more'],['kind','Gentle climate','+5 more happiness'],['spore','Spore blooms','Bio-Spore output +50%']]},
 {id:'ceres',n:'Ceres',col:'#9a8f86',glow:'#c9b8e6',mod:{},cost:{cr:6000,mi:800},st:2,fac:1.6,u:'grav',d:'Low gravity: buildings cost 20% fewer minerals. The richest crystals (mining +50%, deposits hold twice as much), but meteor showers twice as often. Source of Graviton Ore.',
  t:{a:'#57524e',b:'#514c48',sp:['#6c6661','#433f3b','#605a55'],cliff:['#3a3532','#282422']},
  traits:[['dense','Dense veins','Graviton Ore output +50% more'],['quiet','Quiet orbit','Meteor showers no more often than elsewhere'],['ruins','Old mining base','One-time +250 research']]},
 {id:'venus',n:'Venus',col:'#e8c070',glow:'#ffd27a',mod:{solar:1.5},cost:{cr:40000,mi:5000,rm:100},st:4,fac:2.8,u:'sulf',d:'Floating platforms above acid clouds: lay Platforms before building. Corrosion: double upkeep. Solar +50%. Source of Cloud Sulfur.',
  t:{a:'#ead6a4',b:'#e4cf9c',sp:['#f8ecd0','#d6bd84','#f0dfb2'],cliff:['#c4a46a','#9a7c44']},
  traits:[['still','Still winds','Corrosion: upkeep only +50%'],['bright','Bright skies','Solar on Venus +25% more'],['ruins','Sky ruins','One-time +400 research']]},
 {id:'proxima',n:'Proxima b',col:'#c8605a',glow:'#ff9a7a',mod:{},cost:{cr:150000,mi:20000,circ:40},st:6,fac:3.4,u:'shd',d:'Beyond the Warp Gate. Tidally locked: one side always faces its red sun. Day side (left): solar ×2, too hot for farms. Night side (right): no solar, double upkeep, and the only Starlight Shard deposits.',
  t:{a:'#6a4a52',b:'#634450',sp:['#8a6068','#4a3440','#7a5660'],cliff:['#45303a','#2c1f28']},
  traits:[['bright','Blazing day side','Day-side solar ×2.5 instead of ×2'],['mild','Mild night','Night-side upkeep ×1.5 instead of ×2'],['ruins','Alien probe','One-time +800 research']]}
];
const B={
 plat:{n:'Platform',cost:{cr:50},st:4,pl:'venus',d:'A floating deck over the clouds of Venus. Every building there stands on one.'},
 hab:{n:'Habitat Pod',cost:{cr:60},cap:10,en:-1,st:0,d:'Houses 10 colonists.'},
 solar:{n:'Solar Array',cost:{cr:40},en:5,st:0,d:'Basic energy from sunlight.'},
 ext:{n:'Crystal Extractor',cost:{cr:80},en:-1,jobs:1,st:0,dep:1,mine:.4,d:'Mines the crystal deposit it stands on. Beam its crystals to a Storage, or it fills up and stops.'},
 store:{n:'Storage',cost:{cr:60,mi:10},st:0,store:1,upq:10,d:'Holds crystals: 100, 200 or 400 by level. When it is full, new crystals are lost.'},
 oxy:{n:'O2 Generator',cost:{cr:60},p:{ox:3},en:-1,jobs:2,st:0,d:'Produces breathable oxygen.'},
 farm:{n:'Hydro Farm',cost:{cr:60},p:{fo:3},en:-1,jobs:2,st:0,d:'Grows food.'},
 mine:{n:'Asteroid Mine',cost:{cr:80},p:{mi:1.2},en:-2,jobs:3,st:0,d:'Extracts minerals. Tier 1.'},
 stall:{n:'Market Stall',cost:{cr:40},p:{cr:.8},en:-1,jobs:2,st:0,d:'A small stall that earns a few credits. Build as many as you like.'},
 market:{n:'Trade Hub',cost:{cr:150,mi:15},p:{cr:3},en:-1,jobs:3,hap:2,st:1,d:'Sells crystals and brings trade offers. One per planet: level 2 pays 25% more and brings bigger offers, level 3 pays 50% more and brings rare offers.'},
 lab:{n:'Research Lab',cost:{cr:150,mi:20},p:{rs:.4},en:-2,jobs:3,st:1,d:'Produces research.'},
 park:{n:'Bio Dome Park',cost:{cr:120,mi:10},hap:6,en:-1,st:1,d:'A green escape. Boosts happiness.'},
 drill:{n:'Core Drill',cost:{cr:450,mi:40},p:{mi:4},en:-4,jobs:4,hap:-1,st:1,d:'Deep-crust mining. Minerals tier 2.'},
 reactor:{n:'Fusion Reactor',cost:{cr:600,mi:100},en:25,jobs:4,hap:-3,st:2,d:'Huge energy output.'},
 factory:{n:'Nano Factory',cost:{cr:400,mi:50},p:{cr:12,mi:-1.5},en:-3,jobs:6,hap:-2,st:2,d:'Turns minerals into credits.'},
 med:{n:'Med Bay',cost:{cr:350,mi:50},hap:8,en:-1,jobs:3,st:2,d:'Keeps colonists healthy and happy.'},
 refin:{n:'Refinery',cost:{cr:2000,mi:250},en:-4,jobs:4,st:3,d:'Refines its planet\'s crystal, beamed in, into a material for the whole colony: 2 crystals make 1.'},
 fab:{n:'Fabricator',cost:{cr:2500,mi:300},en:-5,jobs:5,st:3,d:'Makes parts from materials in colony stock: Circuits, Hull Plates or Cryo Cores.'},
 shield:{n:'Shield Generator',cost:{cr:5000,mi:800,hull:10},en:-6,jobs:3,st:3,d:'Protects every building within 3 tiles from meteor showers and eruptions while it has power.'},
 wh:{n:'Warehouse',cost:{cr:250,mi:40},en:-1,jobs:1,st:1,d:'Room for more minerals and refined materials. More room at each level.'},
 gravx:{n:'Graviton Drill',cost:{cr:1500,mi:150},en:-4,jobs:4,st:2,pl:'ceres',dep:1,mine:1.2,d:'Advanced extractor: mines a Ceres deposit 3x faster. Ceres only. Beam to Storage; a Cargo Port ships it home.'},
 sulfx:{n:'Sulfur Skimmer',cost:{cr:6000,mi:600},en:-5,jobs:5,st:4,pl:'venus',dep:1,mine:1.2,d:'Advanced extractor: skims Cloud Sulfur from a Venus deposit 3x faster. Venus only.'},
 orb:{n:'Orbital Relay',cost:{cr:4000,mi:500,circ:10},en:-4,jobs:2,st:4,d:'Sends crystals beamed into it to an Orbital Relay on another world, and beams what arrives into the buildings it feeds.'},
 relay:{n:'Relay Tower',cost:{cr:120,mi:20,lq:10},en:-1,st:2,upq:10,d:'Passes crystals on to the next building. Its beams reach 6 tiles instead of 4.'},
 split:{n:'Splitter',cost:{cr:150,mi:20,lq:15},en:-1,st:2,upq:10,d:'Sends what it receives along up to 4 beams: shared round-robin, or filled in order.'},
 merge:{n:'Merger',cost:{cr:200,mi:30},en:-1,st:2,upq:10,d:'Takes up to 4 beams in and sends their sum along one beam (6 tiles). That beam carries 10 a pulse: upgrade it to carry more.'},
 cargo:{n:'Cargo Port',cost:{cr:500,mi:80},en:-2,jobs:3,st:2,noLuna:1,d:'Ships this world\'s crystal home to Luna (one way). To send crystals from Luna to other worlds, use an Orbital Relay (Metropolis). Upgrades ship faster.'},
 rmx:{n:'Rare Metal Drill',cost:{cr:900,mi:120},p:{},en:-4,jobs:4,st:2,pl:'mars',dep:1,mine:1.2,d:'Advanced extractor: mines a Mars deposit 3x faster. Mars only. Beam to Storage; a Cargo Port ships it home.'},
 arc:{n:'Arcology',cost:{cr:1100,mi:180},cap:60,en:-4,st:3,d:'Mega-tower housing 60.'},
 port:{n:'Spaceport',cost:{cr:1800,mi:300,rm:20},p:{cr:28},hap:5,en:-5,jobs:10,st:3,d:'Interstellar trade hub.'},
 uni:{n:'Star Academy',cost:{cr:1500,mi:250,ice:20},p:{rs:3},hap:4,en:-4,jobs:8,st:3,d:'Advanced research.'},
 harv:{n:'Asteroid Harvester',cost:{cr:2800,mi:350,rm:40},p:{mi:15},en:-8,jobs:8,st:3,d:'Orbital ship that strips asteroids. Minerals tier 3.'},
 ice:{n:'Ice Harvester',cost:{cr:2000,mi:250},p:{ox:20,fo:8},en:-4,jobs:5,st:2,pl:'europa',dep:1,mine:1.2,d:'Advanced extractor on a Europa deposit: mines Cryo Ice 3x faster and melts ice into oxygen and water. Europa only.'},
 terra:{n:'Terraformer',cost:{cr:4000,mi:600,ice:60},p:{ox:35,fo:35},en:-10,jobs:8,st:4,d:'Massive oxygen and food.'},
 spire:{n:'Sky Spire',cost:{cr:6000,mi:800,rm:60},cap:200,en:-8,st:4,d:'A gleaming tower housing 200.'},
 gex:{n:'Galactic Exchange',cost:{cr:12000,mi:1500,mag:40},p:{cr:60},hap:4,en:-8,jobs:14,st:4,d:'Trades across the system. Income tier 4.'},
 qins:{n:'Quantum Institute',cost:{cr:10000,mi:1500,ice:60},p:{rs:9},hap:3,en:-8,jobs:12,st:4,d:'Research tier 4.'},
 quant:{n:'Quantum Extractor',cost:{cr:9000,mi:1200,rs:300,mag:80},p:{mi:60},en:-25,jobs:12,st:4,d:'Pulls matter from folded space. Minerals tier 4.'},
 magx:{n:'Magma Tap',cost:{cr:8000,mi:1000},p:{},en:10,jobs:8,st:3,pl:'io',dep:1,mine:1.2,d:'Advanced extractor on an Io deposit: mines Magma Crystals 3x faster and gives geothermal energy. Io only.'},
 he3:{n:'He-3 Extractor',cost:{cr:12000,mi:1500},p:{},en:-10,jobs:10,st:3,pl:'titan',dep:1,mine:1.2,d:'Advanced extractor on a Titan deposit: siphons Helium-3 3x faster. Titan only.'},
 ring:{n:'Orbital Ring',cost:{cr:25000,mi:3000,bio:80},cap:600,hap:5,en:-15,st:5,d:'A floating ring city housing 600.'},
 anti:{n:'Antimatter Plant',cost:{cr:30000,mi:4000,he:150},p:{he:-.3},en:250,jobs:12,hap:-4,st:5,d:'Burns Helium-3 for enormous power.'},
 biox:{n:'Spore Garden',cost:{cr:20000,mi:2000},p:{fo:15},en:-6,jobs:8,hap:3,st:4,pl:'gaia',dep:1,mine:1.2,d:'Advanced extractor on a Gaia deposit: cultivates Bio-Spores 3x faster and grows food. Gaia only.'},
 dyson:{n:'Dyson Ring',cost:{cr:60000,mi:8000,rs:1500},en:800,hap:20,st:5,wonder:1,d:'A wonder of engineering around the sun.'},
 gate:{n:'Warp Gate',cost:{cr:25000,mi:4000},hap:10,st:5,wonder:1,pl:'luna',d:'Opens a path to the stars, built in 5 stages (js/gate.js). It needs a free 2×2 space on Luna. Start each stage, then beam in the crystals it asks for; the last, Ignition, needs the Galactic Hub.'}
};
const LM=[0,1,1.8,2.8];
const STAGES=[
 {n:'Outpost',pop:0,rs:0},{n:'Colony',pop:40,rs:0},{n:'Settlement',pop:250,rs:2500},{n:'Star City',pop:700,rs:12000},
 {n:'Metropolis',pop:2200,rs:40000,parts:{circ:50}},{n:'Interplanetary',pop:5000,rs:3000,pl:3,parts:{circ:150,hull:50}},{n:'Galactic Hub',pop:12000,rs:9500,pl:6,parts:{circ:300,hull:200,cryo:200}}
];
const EXP=[{size:8,cr:400,st:0},{size:10,cr:2500,st:1},{size:12,cr:8000,st:3},{size:14,cr:20000,st:4},{size:16,cr:50000,st:5},{size:20,cr:120000,st:6}];
const MINING=new Set(['mine','drill','harv','quant','rmx']);

// ================= PIXEL ART =================
// Every sprite, terrain tile and decoration is drawn by hand in js/art.js (loaded after this file).
const THUMB={};
const thumb=k=>THUMB[k]||(THUMB[k]=SPR[k].toDataURL());
const img=k=>`<img src="${thumb(k)}" alt="">`;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h01=n=>rng(n*7919+13)();
