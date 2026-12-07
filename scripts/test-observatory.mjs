import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const root = new URL('../',import.meta.url)
const read = path => JSON.parse(readFileSync(new URL(path,root),'utf8'))
const w=read('world.anyo.json'), t=w.entities.find(e=>e.id==='rooftop-telescope'), p=w.entities.find(e=>e.id==='rooftop-telescope-pick')
assert.equal(t.type,'model');assert.equal(t.interaction,undefined);assert.equal(p.type,'box');assert.equal(p.collision,false);assert.equal(p.interaction.action,'open-web-popup');assert.equal(p.interaction.params.app,'observatory');assert.equal(w.materials[p.material].opacity,0);assert.equal(w.materials[p.material].alphaMode,'blend');assert.equal(p.castShadow,false)
assert.deepEqual(p.position,[t.position[0],t.position[1]+1,t.position[2]])
assert.deepEqual(read('web-surface/observatory/web-surface.json').shortcut,{key:'KeyO',label:'Observatory'})
console.log('PASS telescope interaction proxy and observatory shortcut')
assert.equal(w.environment.sky.enabled,true,'RC37 runtime environment requires enabled sky')
assert.equal(w.environment.sky.stars.enabled,false,'keep authored stars only')
assert.equal(w.data.astronomy.visuals.updateProceduralStars,false)
const sun=w.entities.find(e=>e.id===w.data.astronomy.runtime.sun.entityId)
assert.equal(sun.id,'observatory-sun');assert.equal(sun.type,'group');assert.equal(sun.collision,false);assert.equal(w.environment.sky.sunIntensity,0,'disable duplicate environment-map sun');const core=sun.children.find(e=>e.id==='sun-core');assert.equal(core.type,'sphere');assert.deepEqual(core.position,[0,0,0]);assert.equal(w.materials[core.material].emissive,'#ffb900');assert(w.materials[core.material].emissiveIntensity<1);
const halos=sun.children.filter(e=>e.id.startsWith('halo-'));assert.equal(halos.length,3);for(const e of halos){assert.deepEqual(e.position,[0,0,0]);assert.equal(e.collision,false);assert.equal(e.castShadow,false);assert.equal(e.receiveShadow,false);const m=w.materials[e.material];assert.equal(m.alphaMode,'blend');assert.equal(m.side,'double');assert.equal(w.geometries[e.geometry].indices.length,6);assert(readFileSync(new URL(w.assets[m.baseColorTexture].src,root)).subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))}
const moon=w.entities.find(e=>e.id===w.data.astronomy.runtime.moon.entityId)
const light=w.entities.find(e=>e.id===w.data.astronomy.runtime.moon.phaseLightEntityId)
assert.equal(light.lightType,'point');assert.equal(light.castShadow,false)
const lunarTexture=w.assets[w.materials[moon.material].baseColorTexture];assert.equal(lunarTexture.type,'texture');assert.equal(w.materials[moon.material].emissiveIntensity,0)
assert(readFileSync(new URL(lunarTexture.src,root)).subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))
console.log('PASS live sky prerequisite, unique Sun, lunar albedo and phase-light contract')
assert.equal(w.data.astronomy.ui.observer.enabled,true)
assert.equal(w.data.astronomy.ui.observer.deviceLocation,false,'do not request device location when the world loads')
assert.deepEqual(w.data.astronomy.observer,{latitudeDegrees:14.4297,longitudeDegrees:120.9367,elevationMeters:0})
assert.equal(w.environment.sky.cloudCoverage,0);assert.equal(w.environment.sky.cloudDensity,0);assert(!w.data.environmentRuntime?.proceduralClouds);assert.equal(w.environment.sky.width,1536);assert.equal(w.environment.sky.height,768);assert.equal(w.environment.sky.haze,0.035);assert.equal(w.environment.imageQuality.dithering,true)
const clouds=w.entities.find(e=>e.id==='observatory-world-clouds');assert.equal(clouds.children.length,16);assert.equal(clouds.components[0].tracks[0].to,Math.PI*2);assert.equal(clouds.components[0].tracks[0].loop,'repeat');
for(const c of clouds.children){assert.equal(c.collision,false);assert.equal(c.castShadow,false);assert.equal(c.receiveShadow,false);assert(c.position[1]>15);const m=w.materials[c.material];assert.equal(m.alphaMode,'blend');assert.equal(m.side,'double');assert.equal(w.geometries[c.geometry].indices.length,6);assert(readFileSync(new URL(w.assets[m.baseColorTexture].src,root)).subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))}
assert.equal(w.entities.filter(e=>e.id.startsWith('sky-star-')).length,144);assert(w.entities.some(e=>e.id==='distant-planet'));assert(w.entities.some(e=>e.id==='planet-ring'));
console.log('PASS manual-only device location, world-space cloud cards, one visible Sun and preserved stars/planet')

const planet=w.entities.find(e=>e.id==='distant-planet');assert.equal(w.geometries[planet.geometry].kind,'sphere');assert.equal(w.geometries[planet.geometry].radius,8);assert.equal(w.materials[planet.material].baseColor,'#000000');assert.deepEqual(planet.position,[-48,27,-55]);
for(const [id,radius] of [['planet-ring',12],['planet-ring-inner',11.77],['planet-ring-outer',12.23]]){const e=w.entities.find(e=>e.id===id);assert.equal(e.collision,false);assert.deepEqual(e.position,planet.position);assert.deepEqual(e.rotation,[0.3,0,-0.25]);const g=w.geometries[e.geometry];assert.equal(g.kind,'sweep');assert.equal(w.curves[g.path].radius,radius);assert(w.materials[e.material].emissiveIntensity>0);assert.equal(e.castShadow,false);}
assert(!w.entities.some(e=>e.id==='observatory-black-hole'));console.log('PASS original 3D sphere and thin three-band luminous ring');

const bodies=w.data.astronomy.runtime.celestialBodies;assert.equal(bodies.length,1);assert.equal(w.data.astronomy.runtime.fictionalPlanet,undefined);const fictional=bodies[0];assert.equal(fictional.orbit.type,'lunar-offset');assert.equal(fictional.faceObserver,true);
const crimson=w.entities.find(e=>e.id===fictional.entityId);
assert.equal(fictional.orbit.offsetDays,-29);assert.equal(fictional.distance,74);assert.equal(crimson.type,'geometry');assert.equal(w.geometries[crimson.geometry].kind,'sphere');assert.equal(w.geometries[crimson.geometry].radius,6.5);assert(crimson.scale.every(v=>v<0.001));assert.equal(crimson.collision,false);assert.equal(crimson.castShadow,false);assert.equal(crimson.receiveShadow,false);
const crimsonMaterial=w.materials[crimson.material];assert.equal(crimsonMaterial.baseColorTexture,crimsonMaterial.emissiveTexture);assert(crimsonMaterial.emissiveIntensity>0);assert.equal(readFileSync(new URL(w.assets[crimsonMaterial.baseColorTexture].src,root)).subarray(8,12).toString(),'WEBP');
console.log('PASS fictional ringless planet, offset orbit config, hidden fallback and emissive texture');
