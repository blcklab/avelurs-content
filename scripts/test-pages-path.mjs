import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const socket=createServer();socket.listen(0,'127.0.0.1');await once(socket,'listening');const port=socket.address().port;await new Promise(r=>socket.close(r));
const prefix='/portfolio-content/';const origin=`http://127.0.0.1:${port}`;const root=new URL(prefix,origin);
const child=spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url)),'--port',String(port),'--base',prefix],{stdio:['ignore','pipe','inherit']});
const seen=new Set();
function inside(path,base){const url=new URL(path,base);assert.equal(url.origin,root.origin);assert(url.pathname.startsWith(prefix),url.href);return url;}
async function request(url,options={}){const r=await fetch(url,{...options,headers:{Origin:'null',...options.headers},redirect:'error',signal:AbortSignal.timeout(10000)});assert(r.ok,`${r.status} ${url}`);assert.equal(r.headers.get('access-control-allow-origin'),'*',url.href);seen.add(url.href);return r;}
async function json(url){const r=await request(url);assert.match(r.headers.get('content-type'),/application\/json/);return r.json();}
async function asset(path,base){const u=inside(path,base);const r=await request(u,{method:'HEAD'});assert(Number(r.headers.get('content-length'))>0,u.href);return u;}
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('startup timeout')),5000);child.once('error',e=>{clearTimeout(timer);reject(e)});child.once('exit',c=>{clearTimeout(timer);reject(Error('server exited '+c))});child.stdout.once('data',()=>{clearTimeout(timer);resolve()})});
 const page=await(await request(root)).text();assert(page.includes(prefix+'world.anyo.json'));assert(page.includes(encodeURIComponent(root.href)));assert.equal((await fetch(origin+'/world.anyo.json')).status,404);
 const projectURL=inside('anyo.project.json',root);const project=await json(projectURL);assert.equal(project.schema,'anyo-project@1');
 const worldURL=inside(project.world,projectURL);const world=await json(worldURL);
 const audioURL=inside(project.capabilities.audio.manifest,projectURL);const audio=await json(audioURL);assert.equal(audio.autoplay,true);assert.ok(audio.theme);for(const t of audio.tracks){assert.equal(t.waveform,undefined);if(t.soundcloudUrl){assert.equal(t.file,undefined);assert.match(t.soundcloudUrl,/^https:\/\/soundcloud\.com\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/);continue;}const u=await asset(t.file,audioURL);const r=await request(u,{headers:{Range:'bytes=0-31'}});assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,32);}await asset('moonlight-sonata-license.txt',audioURL);
 if(process.env.ANYO_LOADER_DIR){const {fetchRegistryWorld,createRegistryRoute,readRegistryRoot}=await import(pathToFileURL(resolve(process.env.ANYO_LOADER_DIR,'src/lib/registry-source.mjs')).href);const route=createRegistryRoute(root.href);assert.equal(readRegistryRoot(route.slice(route.indexOf('?'))),root.href);const result=await fetchRegistryWorld(root.href,{discoverProject:true});assert.equal(result.worldUrl,worldURL.href);assert.equal(result.project.id,project.id);assert.deepEqual(result.document,world);assert.deepEqual(result.projectDiagnostics,[]);console.log('PASS: actual World Loader registry resolver and project discovery');}

 for(const a of Object.values(world.assets??{}))if(typeof a.src==='string')await asset(a.src,worldURL);
 // Also check image references nested within the world document.
 async function images(x){if(!x||typeof x!=='object')return;for(const [k,v] of Object.entries(x)){if(k==='image'&&typeof v==='string'&&v.startsWith('./'))await asset(v,worldURL);else await images(v)}}await images(world);
 const avatarURL=inside(project.capabilities.avatars.manifest,projectURL);const avatars=await json(avatarURL);
 for(const a of Object.values(avatars.avatars)){await asset(a.src,avatarURL);if(a.animations)await json(inside(a.animations,avatarURL));}
 const animationURL=inside(project.capabilities.animations.manifest,projectURL);const animations=await json(animationURL);
 for(const a of Object.values(animations.clips)){const url=await asset(a.src,animationURL);const r=await request(url,{headers:{Range:'bytes=0-11'}});assert.equal(r.status,206);const b=Buffer.from(await r.arrayBuffer());assert.equal(b.length,12);assert.equal(b.toString('ascii',0,4),'glTF');}
 const surfaceRoot=inside(project.capabilities.webSurfaces.directory,projectURL);
 const catalogURL=inside('manifest.json',root);const manifest=await json(catalogURL);const projects=manifest.projects;await asset(manifest.about.markdown,root);await asset(manifest.hero.avatar.model,root);await asset(manifest.footer.signature.src,root);for(const a of manifest.hero.avatar.animations)await asset(a.src,root);assert(projects.length>0);
 for(const id of ['tessiox-wall','desktop']){const m=inside(`${id}/web-surface.json`,surfaceRoot);const surface=await json(m);for(const entry of [surface.entry,surface.texture.entry]){const u=inside(entry,m);const r=await request(u);assert.match(r.headers.get('content-type'),/text\/html/);const html=await r.text();assert.equal(new URL('../../manifest.json',u).href,catalogURL.href);for(const match of html.matchAll(/(?:src|href)=["'](\.\/[^"']+)["']/g))await asset(match[1],u);}
 for(const p of projects){for(const shot of p.screenshots??[])await asset(shot.src,root);if(p.artwork)await asset(p.artwork,root);if(p.video){const u=await asset(p.video.src,root);const r=await request(u,{headers:{Range:'bytes=0-31'}});assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,32);if(p.video.poster)await asset(p.video.poster,root);}}
 }
 const signURL=inside('blcklab-sign/web-surface.json',surfaceRoot);const sign=await json(signURL);assert.equal(sign.id,'blcklab-sign');for(const entry of [sign.entry,sign.texture.entry,'./sign.js','./texture.js','./shared-state.js'])await asset(entry,signURL);
 const displayURL=inside('blcklab-sign-display/web-surface.json',surfaceRoot);const display=await json(displayURL);assert.equal(display.id,'blcklab-sign-display');assert.equal(display.sharedState,sign.sharedState);for(const entry of [display.entry,display.texture.entry])await asset(entry,displayURL);
 const obsURL=inside('observatory/web-surface.json',surfaceRoot);const obs=await json(obsURL);assert.equal(obs.id,'observatory');await request(inside(obs.entry,obsURL));
 for(const module of ['tessiox-wall/boot.js','tessiox-wall/project-data.js','tessiox-wall/catalog.js','desktop/main.js','desktop/search.js','desktop/profile.js']){const r=await request(inside(module,surfaceRoot),{method:'HEAD'});assert.match(r.headers.get('content-type'),/javascript/);}
 for(const name of ['webgpu','vr','ar'])await asset('assets/profile-icons/'+name+'.svg',root);
 await asset('tessiox-wall/catalog.css',surfaceRoot);
 console.log(`PASS: ${seen.size} distinct URLs under ${prefix}; manifests, assets, Web Surface entries, catalog, CORS, range and JS MIME. Local HTTP simulation only.`);
}finally{child.kill();if(child.exitCode===null)await once(child,'exit');}
