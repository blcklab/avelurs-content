import {createServer} from 'node:http';
import {readFile,stat,realpath} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';
const root=await realpath(fileURLToPath(new URL('../',import.meta.url)));
const args=process.argv.slice(2);const value=(name,fallback)=>{const i=args.indexOf(name);return i<0?fallback:args[i+1]};
const port=Number(value('--port',process.env.PORT??4174));
const mount=value('--base','/');
if(!/^\/(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*\/)*$/.test(mount))throw Error('Base must be an absolute directory path ending in /');
const loader=new URL(process.env.LOADER_URL??'http://127.0.0.1:4173/');
if(!['http:','https:'].includes(loader.protocol))throw new Error('LOADER_URL must use HTTP(S)');
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid port');

const mime={'.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.wav':'audio/wav','.ogg':'audio/ogg','.mp3':'audio/mpeg','.glb':'model/gltf-binary','.vrm':'model/gltf-binary','.vrma':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.avif':'image/avif','.mp4':'video/mp4','.webm':'video/webm'};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function link(backend){const u=new URL(loader);u.searchParams.set('registryRoot',`http://127.0.0.1:${port}${mount}`);if(backend)u.searchParams.set('backend',backend);return u.href;}
const server=createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Range');res.setHeader('Access-Control-Expose-Headers','Content-Length, Content-Range, Accept-Ranges');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 let path;try{path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);return res.end();}
 if(!path.startsWith(mount)){res.writeHead(404);return res.end();}path='/'+path.slice(mount.length);
 if(path==='/'){const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SKULD / local</title><style>body{background:#11141c;color:#e6e5ef;font:16px system-ui;max-width:680px;margin:12vh auto;padding:24px}h1{font-size:64px;letter-spacing:.15em;margin:0}a{color:#c4b4ff}p{line-height:1.65}small{color:#a5a5b7}</style><small>BLCK LAB / LOCAL WORLD</small><h1>SKULD</h1><p>World server online (workspace). Start your existing Anyo World Loader separately, then enter the world.</p><p><a href="${escape(link('webgl2'))}">Enter with WebGL2</a> · <a href="${escape(link('webgpu'))}">Enter with WebGPU</a></p><p><a href="${mount}world.anyo.json">World JSON</a> · <a href="${mount}anyo.project.json">Project manifest</a> · <a href="${mount}web-surface/tessiox-wall/index.html">Craft preview</a> · <a href="${mount}web-surface/desktop/index.html">Desktop preview</a></p></html>`;res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':Buffer.byteLength(html)});return res.end(req.method==='HEAD'?undefined:html);}
 if(path.includes('\\')||path.includes('\0')||path.split('/').some(x=>x.startsWith('.')&&x.length)){res.writeHead(404);return res.end();}

 if(!['/anyo.project.json','/world.anyo.json','/manifest.json','/about.md'].includes(path)&&!path.startsWith('/assets/')&&!path.startsWith('/web-surface/')&&!path.startsWith('/projects/')){res.writeHead(404);return res.end();}
 try{const file=await realpath(resolve(root,'.'+path));if(!file.startsWith(root+sep))throw Error('outside root');const info=await stat(file);if(!info.isFile()||!mime[extname(file)])throw Error('not served');const headers={'Content-Type':mime[extname(file)],'Accept-Ranges':'bytes'};let start=0,end=info.size-1,status=200;const range=req.headers.range;
 if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});return res.end();}if(!m[1])start=Math.max(0,info.size-Number(m[2]));else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}if(start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});return res.end();}status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;}
 headers['Content-Length']=Math.max(0,end-start+1);res.writeHead(status,headers);if(req.method==='HEAD'||!info.size)return res.end();const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`Port ${port} is in use. Run npm run dev -- --port 4175`:e.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>{console.log(`SKULD (workspace): http://127.0.0.1:${port}${mount}`);console.log(`Enter World Loader: ${link('webgl2')}`);});
