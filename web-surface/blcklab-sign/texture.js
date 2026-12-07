import {createSign,connectRGBKun,W,H} from './sign.js';
import {connectState} from './shared-state.js';
export function mountTexture({mode='display'}={}){
const protocol='anyo-sandboxed-texture@1',canvas=document.createElement('canvas');
let token=null,disposed=false,active=true,paused=false,ready=false;
const send=(type,extra={},transfer=[])=>{if(token!==null&&!disposed)parent.postMessage({protocol,token,type,...extra},'*',transfer);};
const invalidate=()=>send('invalidate');
let shared;const sign=createSign({canvas,invalidate,mode,canEdit:()=>shared?.ready===true,onChange:value=>shared?.publish(value)});
shared=connectState({apply:value=>sign.applyState(value),onReady:invalidate});
function resize(w,h){canvas.width=Math.max(1,Math.min(4096,Math.floor(Number(w)||W)));canvas.height=Math.max(1,Math.min(4096,Math.floor(Number(h)||H)));}
addEventListener('message',async e=>{const m=e.data;if(e.source!==parent||!m||m.protocol!==protocol||disposed)return;
 if(m.type==='init'&&token===null&&typeof m.token==='string'){token=m.token;resize(m.width,m.height);ready=true;send('ready');invalidate();void connectRGBKun(sign);return;}
 if(token===null||m.token!==token)return;
 if(m.type==='dispose'){disposed=true;shared.dispose();sign.dispose();return;}
 if(m.type==='resize'){resize(m.width,m.height);invalidate();return;}
 if(m.type==='active'){active=Boolean(m.active);if(!active)sign.close();else invalidate();return;}
 if(m.type==='pause'){paused=true;return;}if(m.type==='resume'){paused=false;invalidate();return;}
 if(m.type==='input'&&ready&&active&&!paused){const i=m.event;if(i?.type==='pointer'&&i.phase==='click'&&i.button===0&&Array.isArray(i.pixel)&&i.pixel.length===2)sign.click(i.pixel[0]*W/canvas.width,i.pixel[1]*H/canvas.height);else if(i?.type==='keyboard'&&i.phase==='down'&&!i.modifiers?.ctrl&&!i.modifiers?.meta&&!i.modifiers?.alt)sign.key(i.key);return;}
 if(m.type==='frame'&&Number.isInteger(m.requestId)&&ready&&active&&!paused){try{sign.draw(shared.time());const bitmap=await createImageBitmap(canvas);if(disposed||!active||paused){bitmap.close();return;}send('frame',{requestId:m.requestId,bitmap},[bitmap]);}catch(err){send('error',{message:String(err)});}}
});
}
