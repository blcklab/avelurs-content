import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const world=read('world.anyo.json');
function model(path){
 const b=readFileSync(new URL(path,root));
 assert.equal(b.subarray(0,4).toString(),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
 const n=b.readUInt32LE(12);assert.equal(b.readUInt32LE(16),0x4e4f534a);
 const j=JSON.parse(b.subarray(20,20+n));const len=b.readUInt32LE(20+n);assert.equal(b.readUInt32LE(24+n),0x004e4942);assert.equal(28+n+len,b.length);
 for(const v of j.bufferViews??[])assert((v.byteOffset??0)+v.byteLength<=len);
 let triangles=0;
 for(const m of j.meshes??[])for(const p of m.primitives){
  const vertexCount=j.accessors[p.attributes.POSITION].count;
  for(const a of Object.values(p.attributes))assert.equal(j.accessors[a].count,vertexCount);
  if(p.indices!==undefined){const a=j.accessors[p.indices],v=j.bufferViews[a.bufferView],size={5121:1,5123:2,5125:4}[a.componentType];assert(size);const off=28+n+(v.byteOffset??0)+(a.byteOffset??0);assert((a.byteOffset??0)+a.count*size<=v.byteLength);for(let i=0;i<a.count;i++)assert(b.readUIntLE(off+i*size,size)<vertexCount);}
  if((p.mode??4)===4)triangles+=j.accessors[p.indices??p.attributes.POSITION].count/3;
 }
 return {bytes:b.length,triangles,j};
}
assert(world.revision>=37);assert.equal(world.environment.shadows.mapSize,1024);assert.equal(world.environment.imageQuality.maxAnisotropy,4);assert.deepEqual([world.environment.sky.width,world.environment.sky.height],[768,384]);
const models=new Map();let bytes=0,triangles=0;
for(const [id,a] of Object.entries(world.assets)){const b=readFileSync(new URL(a.src,root));bytes+=b.length;if(a.type==='model')models.set(id,model(a.src));}
function walk(e){if(e.type==='model'){assert(models.has(e.asset));triangles+=models.get(e.asset).triangles;}for(const child of e.children??[])walk(child);}
for(const e of world.entities)walk(e);
assert(bytes<57*1024*1024);assert(triangles<870000);assert.equal(models.get('realisticGrass').triangles,7804);
const avatar=read('assets/avatars/avatars.json');assert.equal(avatar.avatars[avatar.default].src,'./avelurs-performance.vrm');const vrm=model('assets/avatars/avelurs-performance.vrm');assert(vrm.j.extensionsUsed.includes('VRMC_vrm'));assert(vrm.j.skins.length>0);assert(vrm.bytes<12*1024*1024);
const hero=read('manifest.json').hero;assert(hero);assert.equal(world.entities.length,379);
let particles=0;
for(const e of world.entities){if(e.id.startsWith('bonfire-vfx-'))for(const c of e.components??[])if(c.effect==='sprite-particles')particles+=c.maxParticles;if(e.id.startsWith('blcklab-sign'))assert.equal(e.webSurface.framePolicy.maxFps,12);}
assert.equal(particles,94);
console.log(`PASS Performance Edition: ${ (bytes/1048576).toFixed(2)} MiB world assets; ${triangles} estimated model triangles; ${particles} particle capacity; world-only VRM.`);
