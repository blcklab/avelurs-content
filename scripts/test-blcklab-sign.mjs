import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createSign, sample, W,H,WORD,effects,presets,RGBKUN} from '../web-surface/blcklab-sign/sign.js';
function harness(options={}){const calls=[];const ctx={setTransform(){},clearRect(...args){calls.push(['clear',...args]);},fillText(t,x,y){calls.push(['text',t,this.fillStyle]);},beginPath(){},roundRect(){},fill(){},stroke(){},fillRect(){},strokeRect(){},save(){calls.push(["save"])},restore(){calls.push(["restore"])},translate(...v){calls.push(["translate",...v])},scale(...v){calls.push(["scale",...v])}};const sign=createSign({canvas:{width:W,height:H,getContext:(kind,opts)=>{assert.equal(opts.alpha,true);return ctx;}},...options});return {sign,calls,draw:t=>{calls.length=0;sign.draw(t);return calls.filter(c=>c[0]==='text');},click:(x,y)=>sign.click(x,y)};}
test('transparent sign displays only seven letters; actual RGBKun helper contract changes colors and timing',()=>{const h=harness();const before=h.draw(0);assert.equal(before.map(x=>x[1]).join(''),WORD);assert.deepEqual(h.calls[0],['clear',0,0,W,H]);assert.notDeepEqual(before,h.draw(2000));let c=0,m=0;h.sign.loadApi({resolveStops:p=>{assert.equal(p,'aurora');c++;return [{color:'#ff0000',position:0},{color:'#0000ff',position:50}];}},{getEffectiveDuration:(d,s)=>{m++;return d/s;}});assert.equal(h.sign.source,'RGBKun 1.0.0');assert.equal(h.draw(0)[0][2],'#ff0000');assert(c&&m);assert(RGBKUN.includes('@1.0.0/'));});
test('front-facing controls select each letter and custom hex without mirroring; close restores sign',()=>{const h=harness();h.click(768,288);h.draw(0);assert(h.sign.open);h.click(70+6*199+40,365);for(const key of '123abc')h.sign.key(key);h.sign.key('Enter');assert.equal(h.sign.state.colors[6],'#123abc');assert.equal(h.sign.state.effect,'individual');h.click(1350,60);assert(!h.sign.open);assert.equal(h.draw(0)[6][2],'#123abc');});
test('effects, palettes, speed, glow, direction and reset operate',()=>{const h=harness();h.click(768,288);h.draw(0);for(let i=0;i<effects.length;i++)h.click(200,210);assert.equal(h.sign.state.effect,'flow');for(let i=0;i<presets.length;i++)h.click(600,210);assert.equal(h.sign.state.palette,'aurora');h.click(960,210);h.click(200,290);h.click(1250,210);assert.equal(h.sign.state.speed,1);assert.equal(h.sign.state.glow,.7);assert(h.sign.state.reverse);h.click(960,290);assert.equal(h.sign.state.speed,.65);assert(!h.sign.state.reverse);h.sign.key('Escape');assert(!h.sign.open);assert.equal(sample([{color:'#ff0000',position:0},{color:'#0000ff',position:50}],.25),'#800080');});
test('both glass editors are transparent at rest and readable when open; display cannot edit',()=>{
 const display=harness({mode:'display'}),outside=harness({mode:'overlay'}),inside=harness({mode:'overlay'});
 assert.equal(display.draw(0).map(c=>c[1]).join(''),WORD);display.click(W/2,H/2);assert(!display.sign.open);
 for(const editor of [outside,inside]){
  assert.deepEqual(editor.draw(0),[]);editor.click(W/2,H/2);assert(editor.sign.open);
  const labels=editor.draw(0).map(c=>c[1]);assert(labels.includes('Done'));assert(labels.includes('Lighting settings'));assert(!editor.calls.some(c=>c[0]==='scale'||c[0]==='translate'));
  editor.click(1350,60);assert.deepEqual(editor.draw(0),[]);
  editor.click(W/2,H/2);editor.sign.key('Escape');assert.deepEqual(editor.draw(0),[]);
 }
});
test('both editors update the same display and each other including while closed',()=>{
 const display=harness({mode:'display'});let outside,inside;
 const relay=s=>{for(const h of [display,outside,inside])assert(h.sign.applyState(s));};
 outside=harness({mode:'overlay',onChange:relay});inside=harness({mode:'overlay',onChange:relay});
 outside.click(W/2,H/2);outside.draw(0);outside.click(169,455);assert.equal(display.sign.state.colors[0],'#ff416b');assert.equal(display.draw(0)[0][2],'#ff416b');assert.equal(inside.sign.state.colors[0],'#ff416b');
 outside.click(1350,60);assert.deepEqual(outside.draw(0),[]);
 inside.click(W/2,H/2);inside.draw(0);inside.click(70+6*199+40,365);for(const k of '123abc')inside.sign.key(k);inside.sign.key('Enter');assert.deepEqual(outside.sign.state,display.sign.state);assert.equal(display.draw(0)[6][2],'#123abc');
 inside.click(200,290);assert.equal(display.sign.state.glow,.7);assert.equal(outside.sign.state.glow,.7);
 inside.click(1350,60);assert.deepEqual(inside.draw(0),[]);outside.click(W/2,H/2);assert(outside.draw(0).some(c=>c[1]==='Glow 70%'));
 assert.equal(display.sign.applyState({...display.sign.state,colors:[]}),false);assert.equal(display.draw(0)[6][2],'#123abc');
});
test('one physical double-sided logo and two front-only interactive overlays with a shared app',async()=>{
 const root=new URL('../',import.meta.url);const w=JSON.parse(await readFile(new URL('world.anyo.json',root)));
 const display=w.entities.find(e=>e.id==='blcklab-sign'),editor=w.entities.find(e=>e.id==='blcklab-sign-exterior-editor'),inside=w.entities.find(e=>e.id==='blcklab-sign-interior-editor'),glass=w.entities.find(e=>e.id==='glass-front-top');
 assert.equal(display.webSurface.presentation.side,'double');assert.equal(display.webSurface.interaction.pointer,false);assert.equal(display.webSurface.interaction.keyboard,false);
 const half=w.geometries[glass.geometry].size[2]/2;
 assert(editor.position[2]>display.position[2]);assert(editor.position[2]>glass.position[2]+half);assert(inside.position[2]<glass.position[2]-half);assert.equal(editor.rotation[1],0);assert.equal(inside.rotation[1],Math.PI);
 assert.deepEqual(editor.position.slice(0,2),inside.position.slice(0,2));assert.deepEqual(editor.size,inside.size);
 assert.equal(w.entities.filter(e=>e.id.startsWith('blcklab-sign')).length,3);assert(!w.entities.some(e=>e.id==='blcklab-sign-interior-popup'||e.id==='blcklab-sign-inside'));
 for(const e of [editor,inside]){assert.equal(e.type,'web-surface');assert.equal(e.webSurface.presentation.side,'front');assert(e.webSurface.interaction.pointer);assert(e.webSurface.interaction.keyboard);assert.equal(e.webSurface.source.app,'blcklab-sign');assert.equal(e.webSurface.fallback.image,'./assets/images/blcklab-editor-transparent.png');assert(!e.interaction);}
 for(const e of [display,editor,inside]){assert(e.webSurface.presentation.transparent);assert.equal(e.webSurface.framePolicy.maxFps,12);const m=JSON.parse(await readFile(new URL(`web-surface/${e.webSurface.source.app}/web-surface.json`,root)));assert.equal(m.sharedState,'blcklab-lighting');assert(!m.shortcut);}
});
