// Only Loader-injected, opaque-origin documents receive a state lease.
export const CHANNEL='anyo-web-surface-state@1';
export function connectState({apply, onReady=()=>{}, host=globalThis.parent, scope=globalThis, token=globalThis.document?.querySelector('meta[name="anyo-web-surface-state"]')?.content}={}){
 let revision=-1,epoch=0,disposed=false,pending=null,inflight=false;
 const send=(type,extra={})=>{if(token&&!disposed)host.postMessage({channel:CHANNEL,token,type,...extra},'*');};
 const flush=()=>{if(revision<0||inflight||!pending||disposed)return;const value=pending;pending=null;inflight=true;send('set',{revision,value});};
 function receive(e){const m=e.data;if(disposed||!token||e.source!==host||m?.channel!==CHANNEL||m.token!==token||m.type!=='state'||!Number.isInteger(m.revision)||m.revision<revision||!Number.isFinite(m.epoch))return;
  revision=m.revision;epoch=m.epoch;inflight=false;if(m.value!==null&&!pending)apply(m.value);onReady();flush();
 }
 if(token){scope.addEventListener('message',receive);send('hello');}
 return {get ready(){return revision>=0},time(){return epoch?Math.max(0,Date.now()-epoch):scope.performance?.now?.()??0},publish(value){if(revision<0||disposed)return;pending=value;flush();},dispose(){disposed=true;pending=null;scope.removeEventListener('message',receive)}};
}
