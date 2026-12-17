// Star Colony 3.5 Stage 7: guide pacing (Boss, 17 Dec 2026: "never several new systems in a few minutes; each guide waits until
// the player actually meets the feature").
// - Guides that introduce a system wait until the player meets it: the current goal asks for it, or the player picked that
//   building in the build bar (or, for the Shield, a second disaster hit). Goals come one at a time, so these come one at a time.
// - Between two guides on different systems: at least TUT_SYS_GAP seconds of play (js/v35.js). Urgent guides (something is
//   happening right now: a disaster warning, a visitor, the away report, exploring, arriving on a world, the first beam) keep
//   the short gap.
const goalHas=s=>!!(GOALS[S.mis]&&GOALS[S.mis][0].includes(s));
const TUT_URGENT=['extractor','beam','disaster','visitor','request','away','explore','mist','wreck','rareDep','venus','proxima','chapters'];
for(const id of TUT_URGENT)if(TUTS[id])TUTS[id].urgent=true;
const tutMeet=(id,f)=>{const T=TUTS[id];if(!T)return;const w=T.when;T.when=()=>w()&&f()};
tutMeet('refinery',()=>goalHas('Refinery')||sel==='refin');
tutMeet('fabricator',()=>goalHas('Fabricator')||sel==='fab');
tutMeet('shield',()=>goalHas('Shield')||sel==='shield'||(S.dzN||0)>=2);
tutMeet('orbital',()=>goalHas('Orbital Relay')||sel==='orb');
tutMeet('district',()=>goalHas('district')||(S.mis>=GOALS.findIndex(g=>/district/.test(g[0]))&&GOALS.some(g=>/district/.test(g[0]))));
tutMeet('boost',()=>goalHas('Planet Boost')||S.mis>GOALS.findIndex(g=>/Planet Boost/.test(g[0])));
tutMeet('gate',()=>goalHas('Warp Gate'));
// Relay Towers and Splitters had no guide; they come with the goal that asks for them, or when picked
TUTS.split={n:'Relay Towers and Splitters',when:()=>S.stage>=B.split.st&&(goalHas('Splitter')||sel==='split'||sel==='relay'),steps:[
 {text:'Beams reach 4 tiles. A <b>Relay Tower</b> passes crystals on with a longer beam (6 tiles), so you can carry them across the colony.',at:()=>$q('.bb[data-t="relay"]'),btn:'Next'},
 {text:'A <b>Splitter</b> takes one beam in and sends it along up to 4 beams: shared in turn, or filling one after the other (tap it to choose).',at:()=>$q('.bb[data-t="split"]'),btn:'Got it'}]};
window.__SC.guides={goalHas,TUT_URGENT};
