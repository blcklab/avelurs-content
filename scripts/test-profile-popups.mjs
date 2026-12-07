import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {parseProfile,stackIcon} from '../web-surface/desktop/profile.js';
import {projectsFromManifest} from '../web-surface/tessiox-wall/project-data.js';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('canonical biography preserves all 36 technologies, personal info and note without old section heading',async()=>{
 const data=parseProfile(await read('about.md'));
 assert.equal(data.stack.length,36);assert.equal(data.stack[0],'TypeScript');assert.equal(data.stack.at(-1),'Anyo');
 assert.equal(data.hobbies,'Stargazing, nature trips, and video games.');assert.equal(data.drink,'Coffee.');assert.equal(data.note,'You can call me **Billy**.');assert.equal(data.other,'');assert(!JSON.stringify(data).includes('Other info'));
});
test('icons use pinned Devicon, local pictograms and canonical project artwork; unknown stack entries have safe marks',async()=>{
 const projects=projectsFromManifest(JSON.parse(await read('manifest.json')));
 assert.match(stackIcon('TypeScript').src,/devicon@v2\.18\.0\/icons\/typescript\/typescript-original\.svg$/);
 assert.equal(stackIcon('WebGPU').src,'../../assets/profile-icons/webgpu.svg');
 assert.equal(stackIcon('Anyo',projects).src,projects.find(p=>p.name==='Anyo').artwork);
 assert.equal(stackIcon('constructor').src,null);assert.equal(stackIcon('Phalcon').mark,'P');
});
test('both popup entries share responsive catalog CSS; legacy aspect-ratio and tile image sizing removed',async()=>{
 for(const name of ['desktop','tessiox-wall']){const html=await read(`web-surface/${name}/index.html`);assert.match(html,/catalog\.css/);assert.doesNotMatch(await read(`web-surface/${name}/styles.css`),/\.simple-grid/);}
 const css=await read('web-surface/tessiox-wall/catalog.css');assert.match(css,/repeat\(7,minmax/);assert.match(css,/repeat\(6,minmax/);assert.match(css,/aspect-ratio:auto/);assert.match(css,/overflow-wrap:anywhere/);
 assert.doesNotMatch(await read('web-surface/tessiox-wall/catalog.js'),/max-height','72px/);
 const main=await read('web-surface/desktop/main.js');assert.match(main,/put\('#home \.lead','Computer Scientist'\)/);assert.match(main,/mountProfile\(/);
});
