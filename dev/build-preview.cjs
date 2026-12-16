// Builds the 3.5 preview into ./preview/ so it can run at /Star-Colony/preview/ next to the live game.
// The preview has its own save keys, service worker cache and status.json, so it never touches the live game's
// save (starcolony_save / starcolony_save_backup) or its offline cache. Run: node dev/build-preview.cjs
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'preview');
const FILES=['index.html','style.css','manifest.json','logo.png','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','favicon.ico','favicon-32.png',
 'js/data.js','js/art.js','js/engine.js','js/ui.js','js/v31.js','js/v35.js','js/auto.js','js/problems.js','js/feel.js','js/craft.js','js/disaster.js','js/difficulty.js','js/worlds.js','js/links.js','js/districts.js','js/visitors.js','js/minigames.js','js/gate.js','js/mega.js','js/chapters.js','js/away.js','js/world.js','js/explore.js','js/rare.js','js/beams.js','js/dev.js','js/intro.js','js/status.js'];
const VER=(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/GAME_VERSION='([^']+)'/)||[])[1]||'3.5.0';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'js'),{recursive:true});
for(const f of FILES){let t=fs.readFileSync(path.join(root,f));
 if(f==='js/engine.js'){t=t.toString();const n=t.length;
  t=t.replace("'starcolony_save_backup'","'starcolony35p_save_backup'").replace("SAVE_KEY='starcolony_save'","SAVE_KEY='starcolony35p_save'")
   .replace("ARCH_KEY='starcolony_save_31'","ARCH_KEY='starcolony35p_save_31'").replace("'starcolony_save_broken_'","'starcolony35p_save_broken_'").replace("MAP_BAK='starcolony_save_v2map'","MAP_BAK='starcolony35p_save_v2map'");
  if(/'starcolony_save/.test(t))throw new Error('engine.js still uses a live save key');}
 if(f==='index.html')t=t.toString().replace('<title>Star Colony</title>','<title>Star Colony 3.5 Preview</title>').replace('content="Star Colony">','content="SC 3.5 Preview">');
 if(f==='manifest.json'){const m=JSON.parse(t);m.name='Star Colony 3.5 Preview';m.short_name='SC Preview';m.id='./';m.start_url='./';m.scope='./';t=JSON.stringify(m,null,1)}
 fs.writeFileSync(path.join(out,f),t)}
fs.writeFileSync(path.join(out,'status.json'),JSON.stringify({maintenance:false,version:VER,message:''}));
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8').replace(/const VERSION='[^']*';/,`const VERSION='star-colony-preview-${VER}';`)
 .replace(/caches\.keys\(\)\.then\(ks=>Promise\.all\(ks\.filter\(k=>k!==VERSION\)/,"caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('star-colony-preview-')&&k!==VERSION)");
if(!sw.includes("startsWith('star-colony-preview-')"))throw new Error('sw.js cleanup rule not found');
fs.writeFileSync(path.join(out,'sw.js'),sw);
console.log('preview built:',VER,FILES.length+2,'files');
