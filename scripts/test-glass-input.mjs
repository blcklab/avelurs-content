import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const read=p=>readFile(new URL('../'+p,import.meta.url));
const html=(await read('web-surface/tessiox-wall/texture.html')).toString();
const manifest=JSON.parse(await read('manifest.json'));const catalog=manifest.projects;
async function setup(data=catalog,{failed=[],defer=false}={}){
 const events=[],messages=[];let listener;const parent={postMessage:(m,o,t)=>messages.push({m,t})};
 const ctx={setTransform(){},clearRect:(...a)=>events.push(['clear',...a]),drawImage:(bitmap,...args)=>events.push(['artwork',bitmap.url,...args]),beginPath(){},roundRect:(...a)=>events.push(['rect',...a]),fill(){},stroke(){},fillText:(s)=>events.push(['text',s]),save(){},restore(){},rect(){},clip(){},translate:(...a)=>events.push(['translate',...a]),measureText:s=>({width:s.length*25}),fillRect(){throw Error('full-frame background forbidden')}};
 const canvas={width:0,height:0,getContext:(mode,opts)=>{assert.equal(opts.alpha,true);return ctx;}};
 const artworkRequests=[],closed=[],pending=[];let fetches=0;
 const context={parent,URL,AbortController,fetch:async(url,options)=>{
  assert.equal(options.credentials,'omit');if(String(url).endsWith('/manifest.json')){fetches++;return {ok:true,json:async()=>({...manifest,projects:data})};}
  assert.equal(options.mode,'cors');assert.equal(options.redirect,'error');assert(options.signal);artworkRequests.push(String(url));
  if(defer)await new Promise(resolve=>pending.push(resolve));
  if(failed.some(p=>String(url).endsWith(p)))return {ok:false};
  return {ok:true,blob:async()=>({type:'image/webp',url:String(url)})};
 },document:{baseURI:'http://localhost/portfolio-content/web-surface/tessiox-wall/texture.html',createElement:()=>canvas},addEventListener:(type,fn)=>listener=fn,createImageBitmap:async(source)=>source===canvas?{close(){}}:{url:source.url,width:384,height:384,close(){closed.push(source.url);}}};
 vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
 const send=(data,source=parent)=>listener({source,data:{protocol:'anyo-sandboxed-texture@1',token:'session',...data}});
 const input=(event,extra={})=>send({type:'input',event,...extra});
 const click=(x,y,button=0)=>input({type:'pointer',phase:'click',button,pixel:[x,y]});
 const key=key=>input({type:'keyboard',phase:'down',key});
 let requestId=0;const frame=async()=>{events.length=0;await send({type:'frame',requestId:++requestId});return events.map(a=>a.slice());};
 const texts=()=>events.filter(a=>a[0]==='text').map(a=>a[1]);
 await send({type:'init',width:1920,height:1080},{});assert.equal(messages.length,0);
 await send({type:'init',width:1920,height:1080});assert.equal(fetches,1);assert.equal(messages[0].m.type,'ready');assert.equal(messages[1].m.type,'invalidate');
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 return {send,input,click,key,frame,texts,events,messages,canvas,artworkRequests,closed,pending,settle};
}
test('transparent grid, hover, all eight individual tile selections and back navigation',async()=>{
 const s=await setup();await s.frame();assert(s.texts().includes(manifest.openSource.title));
 await s.input({type:'pointer',phase:'move',pixel:[100,260]});assert((await s.frame()).some(a=>a[0]==='rect'&&a[1]===82));
 await s.input({type:'pointer',phase:'leave'});await s.frame();assert(s.texts().includes(manifest.openSource.title));
 for(let i=0;i<Math.min(8,catalog.length);i++){await s.click(110+i%4*445,270+Math.floor(i/4)*362);await s.frame();assert(s.texts().includes(catalog[i].name));assert(s.texts().includes(catalog[i].packageName));assert(!s.texts().includes(manifest.openSource.title));await s.click(110,100);assert((await s.frame()).some(a=>a[0]==='text'&&a[1]===manifest.openSource.title));}
 assert(s.messages.some(x=>x.m.type==='frame'&&x.t.length===1));
});
test('scaled pixel coordinates, keyboard selection, previous/next and trusted input',async()=>{
 const s=await setup();await s.send({type:'resize',width:960,height:540});await s.click(55,135,2);assert((await s.frame()).some(a=>a[0]==='text'&&a[1]===manifest.openSource.title));
 await s.input({type:'pointer',phase:'click',button:0,pixel:[55,135]},{token:'wrong'});assert((await s.frame()).some(a=>a[0]==='text'&&a[1]===manifest.openSource.title));
 await s.click(55,135);await s.frame();assert(s.texts().includes(catalog[0].name));assert.deepEqual(s.events[0],['clear',0,0,960,540]);
 await s.click(800,470);await s.frame();assert(s.texts().includes(catalog[1%catalog.length].name));await s.key('ArrowLeft');await s.frame();assert(s.texts().includes(catalog[0].name));await s.key('Escape');assert((await s.frame()).some(a=>a[0]==='text'&&a[1]===manifest.openSource.title));
 await s.key('1');await s.frame();assert(s.texts().includes(catalog[0].name));await s.key('Backspace');await s.key('ArrowRight');await s.key('Enter');await s.frame();assert(s.texts().includes(catalog[1%catalog.length].name));
 await s.send({type:'pause'});const n=s.messages.length;await s.click(55,50);await s.frame();assert.equal(s.messages.length,n);await s.send({type:'resume'});await s.frame();assert(s.texts().includes(catalog[1%catalog.length].name));
 await s.send({type:'dispose'});const m=s.messages.length;await s.frame();assert.equal(s.messages.length,m);
});

test('detail wheel scroll is clipped, bounded and reset on project navigation',async()=>{
 const data=structuredClone(catalog);data[0].description='A detailed project description for scrolling. '.repeat(14);
 const s=await setup(data);await s.click(110,270);await s.frame();
 await s.input({type:'pointer',phase:'wheel',pixel:[300,500],delta:[0,5000]});await s.frame();
 const y=s.events.find(a=>a[0]==='translate')[2];assert(y<0&&y>-1000);
 await s.input({type:'pointer',phase:'wheel',pixel:[300,500],delta:[0,-5000]});await s.frame();assert.equal(s.events.find(a=>a[0]==='translate')[2],-0);
 await s.click(1600,940);await s.frame();assert.equal(s.events.find(a=>a[0]==='translate')[2],-0);
});

test('more than eight projects paginate, preserve selection, and handle a partial last page',async()=>{
 const data=Array.from({length:19},(_,i)=>({...catalog[0],name:`Project ${i+1}`,packageName:`pkg-${i+1}`}));
 const s=await setup(data);await s.frame();assert(s.texts().includes('1 / 3'));assert(!s.texts().includes('Project 9'));
 await s.click(1750,100);await s.frame();assert(s.texts().includes('2 / 3'));assert(s.texts().includes('Project 9'));await s.key('8');await s.frame();assert(s.texts().includes('Project 16'));await s.key('Escape');await s.key('PageDown');await s.frame();assert(s.texts().includes('3 / 3'));assert(s.texts().includes('Project 19'));await s.key('8');await s.frame();assert(s.texts().includes(manifest.openSource.title));await s.click(100,260);await s.frame();assert(s.texts().includes('Project 17'));
});


test('canonical artwork loads lazily, preserves aspect ratio and is cached across navigation',async()=>{
 const s=await setup();assert.equal(s.artworkRequests.length,0);await s.frame();await s.settle();
 assert.equal(s.artworkRequests.length,8);assert(s.artworkRequests[0].endsWith('/portfolio-content/'+catalog[0].artwork));
 const first=await s.frame();const images=first.filter(a=>a[0]==='artwork');assert.equal(images.length,8);assert.equal(images[0][4],images[0][5]);assert(s.texts().includes(catalog[0].symbol));
 await s.click(110,270);const detail=(await s.frame()).filter(a=>a[0]==='artwork');assert.equal(detail.length,1);assert.equal(detail[0][4],192);assert.equal(s.artworkRequests.length,8);
 await s.key('Escape');await s.key('PageDown');await s.frame();await s.settle();assert.equal(s.artworkRequests.length,16);assert.equal((await s.frame()).filter(a=>a[0]==='artwork').length,8);
 await s.key('PageUp');await s.frame();assert.equal(s.artworkRequests.length,16);await s.send({type:'dispose'});assert.equal(s.closed.length,16);
});
test('unavailable, missing and unsafe artwork retain symbol without retrying or requesting external URLs',async()=>{
 const data=structuredClone(catalog.slice(0,5));data[1].artwork='https://example.com/icon.webp';data[2].artwork='projects/../secret.webp';delete data[3].artwork;data[4].artwork='projects/%2e%2e/secret.webp';
 const s=await setup(data,{failed:[data[0].artwork]});await s.frame();await s.settle();assert.equal(s.artworkRequests.length,1);const result=await s.frame();assert.equal(result.filter(a=>a[0]==='artwork').length,0);for(const p of data)assert(s.texts().includes(p.symbol));await s.click(110,270);await s.frame();assert(s.texts().includes(data[0].symbol));assert.equal(s.artworkRequests.length,1);
});
test('pending artwork does not block frames and late bitmaps are closed after disposal',async()=>{
 const s=await setup(catalog.slice(0,2),{defer:true});const fallback=await s.frame();assert.equal(fallback.filter(a=>a[0]==='artwork').length,0);assert.equal(s.pending.length,2);await s.send({type:'dispose'});const n=s.messages.length;for(const resolve of s.pending)resolve();await s.settle();assert.equal(s.closed.length,2);assert.equal(s.messages.length,n);
});
