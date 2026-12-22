// 4.0.4: a calmer screen on a phone (claude/star-colony-feature-pacing.md). Nothing is removed: things appear when they
// become useful. Loaded last so it wraps every earlier renderRes / renderBuild / renderBottom / Goals / Menu.
//  - resource cards: Research shows after the first Research Lab (or any research), Happiness from 10 colonists (or as
//    soon as it is low), Lunar Quartz after the first Extractor or Storage (or any Quartz)
//  - build bar: buildings of later stages are not listed one by one; a single "Next unlock" card says what comes next
//  - Goals window: Visitors from the Colony stage (or a visitor is waiting), Offers once a Trade Hub stands,
//    Network once the first beam is linked
//  - Layout button from 8 buildings (or while Layout mode is on)
//  - Menu → Send feedback: hidden until FEEDBACK_URL is set (a Google Form pre-filled link whose answers for
//    version, device, stage and planet are the words VERSI, DEVICE, STAGE and PLANET)
const FEEDBACK_URL='';

const calmShow={
 rs:()=>S.rs>=1||count('lab')>0,
 hap:()=>S.pop>=10||S.hap<35,
 lq:()=>S.lq>=1||count('ext')>0||count('store')>0};
const _renderRes404=renderRes;
renderRes=function(){_renderRes404();if(!S)return;for(const k in calmShow){const e=document.querySelector(`#res .r[data-k="${k}"]`);if(e)e.style.display=calmShow[k]()?'':'none'}};

const _renderBuild404=renderBuild;
renderBuild=function(){_renderBuild404();const L=[...document.querySelectorAll('#build .bb.lock')];if(!L.length)return;
 const st=+L[0].dataset.lock,first=L[0].querySelector('.n').textContent,more=L.length-1;
 L.slice(1).forEach(e=>e.remove());const c=L[0];c.classList.add('next');
 c.innerHTML=`${ic('lock','ic')}<div class="n">Next: ${first}</div><div class="c" style="color:#9aa6d6">${more?`+${more} more · `:''}${STAGES[st].n}</div>`};

const _renderBottom404=renderBottom;
renderBottom=function(){_renderBottom404();if(!S)return;const b=$('bLay');if(!b)return;const on=layoutMode||bldList().length>=8;b.style.display=on?'':'none';$('bottom').classList.toggle('n5',!on)};

function calmSec(name,show){if(show)return;const secs=[...document.querySelectorAll('#mbox .sec')].filter(s=>s.textContent.trim().startsWith(name));
 for(const s of secs){let n=s.nextElementSibling;s.remove();while(n&&n.matches('.brk,.xfx,p')){const x=n.nextElementSibling;n.remove();n=x}}}   // a section is its title + its box (and a note)
const _bMis404=$('bMis').onclick;
$('bMis').onclick=()=>{_bMis404();if(!S||!document.querySelector('#mbox h2'))return;
 calmSec('Visitors',S.stage>=1||!!S.vis);
 calmSec('Offers',count('market')>0||(S.offers&&S.offers.length>0));
 calmSec('Network',(S.beams&&S.beams.length>0)||Object.keys(S.ms||{}).length>0)};

function feedbackLink(){const dev=(/iPad|Tablet/i.test(navigator.userAgent)?'tablet':/Mobi|Android|iPhone/i.test(navigator.userAgent)?'phone':'pc')+` ${innerWidth}x${innerHeight}`;
 const v={VERSI:window.GAME_VERSION||'',DEVICE:dev,STAGE:S?STAGES[S.stage].n:'',PLANET:S?PLANETS[S.cur].n:''};
 let u=FEEDBACK_URL;for(const k in v)u=u.replace(k,encodeURIComponent(v[k]));return u}
const _menu404=$('bMenu').onclick;
$('bMenu').onclick=()=>{_menu404();if(!FEEDBACK_URL)return;const r=$('mReset')&&$('mReset').closest('.row2');if(!r||$('mFeed'))return;
 r.insertAdjacentHTML('beforebegin',`<div class="row2"><button class="btn g" id="mFeed">${ic('star')}Send feedback</button></div>`);
 $('mFeed').onclick=()=>{window.open(feedbackLink(),'_blank','noopener')}};
if(typeof S!=='undefined'&&S&&typeof renderAll==='function')try{renderAll()}catch(e){}
