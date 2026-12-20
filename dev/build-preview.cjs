// Builds a playtest copy into ./preview/. The folder can be uploaded to any static host, at any sub-path.
// The copy has its own save keys, service worker cache and status.json, so even on the live game's own address it never
// touches the live save (starcolony_save / starcolony_save_backup) or the live offline cache. Run: node dev/build-preview.cjs
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'preview');
// the same files the live game caches offline, so a new file in sw.js FILES is picked up here by itself
const FILES=eval(fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const FILES=(\[.*?\]);/)[1]).filter(f=>f!=='./');
const VER=(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/GAME_VERSION='([^']+)'/)||[])[1]||'4.0.0';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const f of FILES){let t=fs.readFileSync(path.join(root,f));
 if(f==='js/engine.js'){t=t.toString();const n=t.length;
  t=t.replace(/'starcolony_save/g,"'starcolony35p_save");   // every save key (the Test Lab's sclab_ keys come from these)
  if(/'starcolony_save/.test(t))throw new Error('engine.js still uses a live save key');
  // the Test Lab keeps its usual sclab_ keys (js/dev.js writes them by name)
  const lk="k.replace('starcolony','sclab')";if(!t.includes(lk))throw new Error('engine.js lab key rule not found');t=t.replace(lk,"k.replace(/starcolony(35p)?/,'sclab')");}
 if(f==='index.html')t=t.toString().replace('<title>Star Colony</title>','<title>Star Colony '+VER+' Preview</title>').replace('content="Star Colony">','content="SC Preview">');
 if(f==='manifest.json'){const m=JSON.parse(t);m.name='Star Colony Preview';m.short_name='SC Preview';m.id='./';m.start_url='./';m.scope='./';t=JSON.stringify(m,null,1)}
 fs.mkdirSync(path.dirname(path.join(out,f)),{recursive:true});fs.writeFileSync(path.join(out,f),t)}
fs.writeFileSync(path.join(out,'status.json'),JSON.stringify({maintenance:false,version:VER,message:''}));
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8').replace(/const VERSION='[^']*';/,`const VERSION='star-colony-preview-${VER}';`)
 .replace("k.startsWith('star-colony-v')","k.startsWith('star-colony-preview-')");
if(!sw.includes("startsWith('star-colony-preview-')"))throw new Error('sw.js cleanup rule not found');
fs.writeFileSync(path.join(out,'sw.js'),sw);
console.log('preview built:',VER,FILES.length+2,'files');
