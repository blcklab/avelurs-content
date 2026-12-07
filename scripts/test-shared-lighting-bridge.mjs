import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
if(!process.argv[2])throw Error('Usage: node scripts/test-shared-lighting-bridge.mjs /path/to/anyo-world-loader');
const {createWebSurfaceStateSession}=await import(pathToFileURL(resolve(process.argv[2],'src/lib/web-surface-state.mjs')).href);
import {connectState} from '../web-surface/blcklab-sign/shared-state.js';
import {defaults, normalizeState} from '../web-surface/blcklab-sign/sign.js';
let receive;const hostTarget={addEventListener(t,f){receive=f},removeEventListener(){receive=null}};
const app={sharedState:'blcklab-lighting'},display={sharedState:'blcklab-lighting'};const session=createWebSurfaceStateSession([app,display],{target:hostTarget});
function endpoint(app){const lease=session.attach(app),token=lease.decorate('<!doctype html>').match(/content="([^"]+)"/)[1];let listen,value=defaults();const scope={addEventListener(t,f){listen=f},removeEventListener(){listen=null}};const host={postMessage(m){queueMicrotask(()=>receive?.({origin:'null',source:frame,data:m}))}};const frame={postMessage(m){queueMicrotask(()=>listen?.({source:host,data:m}))}};const client=connectState({host,scope,token,apply(s){assert(normalizeState(s));value=s}});return {client,get value(){return value},close(){client.dispose();lease.dispose()}}}
const tick=()=>new Promise(resolve=>setImmediate(resolve));const glass=endpoint(display),outside=endpoint(app),inside=endpoint(app);await tick();assert(glass.client.ready&&outside.client.ready&&inside.client.ready);
outside.client.publish({...defaults(),effect:'individual',colors:Array(7).fill('#ff0000')});await tick();assert.equal(glass.value.colors[0],'#ff0000');assert.equal(inside.value.colors[6],'#ff0000');inside.client.publish({...inside.value,colors:Array(7).fill('#00ff00'),glow:1});await tick();assert.equal(glass.value.colors[0],'#00ff00');assert.equal(outside.value.glow,1);inside.close();const reopened=endpoint(app);await tick();assert.equal(reopened.value.colors[0],'#00ff00');assert.equal(reopened.value.glow,1);session.dispose();console.log('PASS: actual world client + Loader relay, both edit directions, editor recreation (simulated message transport).');
