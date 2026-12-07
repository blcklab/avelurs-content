import assert from 'node:assert/strict';
import {readFile,stat,readdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const project=JSON.parse(await readFile(new URL('anyo.project.json',root),'utf8'));
const manifest=new URL(project.capabilities.audio.manifest,root);
const catalog=JSON.parse(await readFile(manifest,'utf8'));
assert.equal(catalog.schema,'anyo-world-soundscapes@1');
assert.equal(catalog.autoplay,true);assert.equal(catalog.shuffle,true);
assert.equal(catalog.playlists,undefined);
assert.ok(Array.isArray(catalog.tracks)&&catalog.tracks.length>=1&&catalog.tracks.length<=64);
assert.equal(new Set(catalog.tracks.map(t=>t.id)).size,catalog.tracks.length);
assert.equal(Object.keys(catalog.theme).length,8);
assert.ok(Object.values(catalog.theme).every(v=>/^#[0-9a-f]{6}$/.test(v)));
for(const track of catalog.tracks){
 assert.match(track.id,/^[a-z0-9-]+$/);
 assert.ok(typeof track.title==='string'&&track.title.trim());
 assert.ok(typeof track.artist==='string'&&track.artist.trim());
 for(const field of ['waveform','videoId','src','source'])assert.equal(track[field],undefined,`${track.id}: unexpected ${field}`);
 if(track.soundcloudUrl!==undefined){
  assert.equal(track.file,undefined);
  assert.match(track.soundcloudUrl,/^https:\/\/soundcloud\.com\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/?$/);
  const [artist,slug]=new URL(track.soundcloudUrl).pathname.split('/').filter(Boolean);
  assert.ok(!['discover','search','stream','you','pages','stations'].includes(artist.toLowerCase()));
  assert.ok(!['sets','tracks','likes','reposts','albums','popular-tracks','spotlight'].includes(slug.toLowerCase()));
 }else{
  assert.match(track.file,/^[a-z0-9-]+\.(mp3|ogg|wav|m4a)$/);
  const info=await stat(new URL(track.file,manifest));assert.ok(info.isFile()&&info.size>0);
 }
 for(const field of ['creditUrl','producerUrl'])if(track[field]!==undefined){const u=new URL(track[field]);assert.equal(u.protocol,'https:');assert.ok(!u.username&&!u.password);}
}
const moon=catalog.tracks.find(t=>t.id==='moonlight-sonata');
if(moon){assert.equal(moon.license,'CC BY-NC 4.0');assert.match(moon.credit,/Roel van Kuppevelt.*Maarten Schellekens/);assert.ok((await stat(new URL(moon.file,manifest))).size>1000000);}
const again=catalog.tracks.find(t=>t.id==='again-or3o');
if(again)assert.equal(again.soundcloudUrl,'https://soundcloud.com/user-436607290/again-yui-cover-or3o');
assert.match(await readFile(new URL('moonlight-sonata-license.txt',manifest),'utf8'),/CC BY-NC 4.0/);
assert.ok(!(await readdir(new URL('./',manifest))).some(n=>n.endsWith('.waveform.json')),'Obsolete waveform sidecar remains');
console.log(`PASS: ${catalog.tracks.length} tracks, shuffle, autoplay, theme, recording credits and native visualization without sidecars.`);
