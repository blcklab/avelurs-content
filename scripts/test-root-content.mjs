import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {projectsFromManifest,sharedMediaPath} from '../web-surface/tessiox-wall/project-data.js';
const root=new URL('../',import.meta.url);
const manifest=JSON.parse(await readFile(new URL('manifest.json',root),'utf8'));
const projects=projectsFromManifest(manifest);
assert.equal(projects.length,27);
for(const p of projects){for(const path of [p.artwork,...(p.screenshots??[]).map(s=>s.src),p.video?.poster].filter(Boolean)){assert(sharedMediaPath(path));assert((await stat(new URL(path.slice(6),root))).isFile())}if(p.video){assert(sharedMediaPath(p.video.src,true));assert((await stat(new URL(p.video.src.slice(6),root))).isFile());}}
const changed=structuredClone(manifest);changed.projects.reverse();changed.projects[0].name='Changed project';assert.equal(projectsFromManifest(changed)[0].name,'Changed project');assert.equal(projectsFromManifest(changed)[0].packageName,manifest.projects.at(-1).packageName);
for(const path of ['../secret.webp','https://example.com/a.webp','/a.webp','projects/%2e%2e/secret.webp']){const bad=structuredClone(manifest);bad.projects[0].artwork=path;assert.throws(()=>projectsFromManifest(bad));}
console.log('PASS: 27 canonical projects, direct root media, edited catalog and unsafe path rejection.');
