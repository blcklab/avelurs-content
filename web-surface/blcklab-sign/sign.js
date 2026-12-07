// RGBKun 1.0.0 public color and motion helpers, adapted to Anyo's canvas frames.
export const RGBKUN='https://cdn.jsdelivr.net/npm/@blcklab/rgbkun@1.0.0/dist/';
export const W=1536,H=576, WORD='BLCKLAB';
export const effects=['flow','wave','drift','pulse','breathe','static','individual'];
export const presets=['spectrum','neon','aurora','sunset','pastel','cyber','ocean','ember','ice'];
const localPalettes={spectrum:['#ff426b','#ffc66b','#83ed84','#65dfff','#a28bff'],neon:['#ff67cf','#a88bff','#48d8ff','#75ffcd'],aurora:['#a3ffda','#72baff','#b8a0ff','#f6c9e7'],sunset:['#ff637d','#ffab6c','#ffe6a5','#eaa9df'],pastel:['#ffd2e6','#d3c8ff','#b9e7ff','#bbf5d7'],cyber:['#ef64ff','#8170ff','#25e6f0','#46f7b7'],ocean:['#5287f1','#42bde6','#91ecf1','#4c9dd7'],ember:['#ff6665','#ffa35e','#ffe19a','#ff8565'],ice:['#d3f4ff','#83d3ff','#97baff','#e8edff']};
const fallbackColors=['#f1f4ff','#b8d5ff','#bda9ff','#f1c8dc','#f8e6d4','#d1f5e8','#f1f4ff'];
export const defaults=()=>({effect:'flow',palette:'aurora',speed:0.65,glow:0.45,brightness:1,reverse:false,colors:[...fallbackColors]});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mod=n=>((n%1)+1)%1;
export function sample(stops,t){t=mod(t)*100;let i=stops.findIndex((s,j)=>j+1===stops.length||t<stops[j+1].position);if(i<0)i=0;const a=stops[i],b=stops[(i+1)%stops.length],p=(t-a.position)/((i+1===stops.length?100:b.position)-a.position);const rgb=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16));const x=rgb(a.color),y=rgb(b.color);return '#'+x.map((v,k)=>Math.round(v+(y[k]-v)*clamp(p,0,1)).toString(16).padStart(2,'0')).join('');}
export function normalizeState(value){
 if(!value||typeof value!=='object')return null;
 const {effect,palette,speed,glow,brightness,reverse,colors}=value;
 if(!effects.includes(effect)||!presets.includes(palette)||!Number.isFinite(speed)||speed<.25||speed>2||!Number.isFinite(glow)||glow<0||glow>1||!Number.isFinite(brightness)||brightness<.4||brightness>1||typeof reverse!=='boolean'||!Array.isArray(colors)||colors.length!==7||!colors.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))return null;
 return {effect,palette,speed,glow,brightness,reverse,colors:[...colors]};
}
export function createSign({canvas,invalidate=()=>{},mode='preview',onChange=()=>{},onClose=()=>{},canEdit=()=>true}){
 const ctx=canvas.getContext('2d',{alpha:true});let state=defaults(),open=mode==='popup',selected=0,hex='',api=null,source='Local fallback',buttons=[],disposed=false;
 const colorStops=()=>api?api.resolveStops(state.palette):localPalettes[state.palette].map((color,i,a)=>({color,position:i*100/a.length}));
 const motionTime=t=>t/(api?api.getEffectiveDuration(9000,state.speed):9000/state.speed)*(state.reverse?-1:1);
 const publish=()=>{onChange(structuredClone(state));invalidate();};
 const update=(key,value)=>{state[key]=value;publish();};
 function close(){open=false;hex='';invalidate();if(mode==='popup')onClose();}
 function setColor(c){if(/^#[0-9a-f]{6}$/i.test(c)){state.colors[selected]=c;state.effect='individual';hex='';publish();}}
 function cycle(key,values){update(key,values[(values.indexOf(state[key])+1)%values.length]);}
 function loadApi(color,motion){if(disposed)return;if(typeof color.resolveStops!=='function'||typeof motion.getEffectiveDuration!=='function')throw Error('RGBKun public API unavailable');api={resolveStops:color.resolveStops,getEffectiveDuration:motion.getEffectiveDuration};source='RGBKun 1.0.0';invalidate();}
 function text(s,x,y,size=32,color='#e6eaf3',weight=500,align='left'){ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);}
 function button(label,x,y,w,h,fn,active=false){ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fillStyle=active?'#425375':'#222935';ctx.fill();ctx.strokeStyle=active?'#a8d4ff':'#586373';ctx.lineWidth=2;ctx.stroke();text(label,x+w/2,y+h/2,30,'#f2f5fa',600,'center');buttons.push({x,y,w,h,fn});}
 function word(t,small=false){const stops=colorStops(),phase=motionTime(t),effect=state.effect,step=small?102:187,center=small?100:288,font=small?136:250;for(let i=0;i<WORD.length;i++){let p=i/WORD.length,alpha=state.brightness;if(effect==='flow')p-=phase;else if(effect==='wave')p+=.25*Math.sin(phase*Math.PI*2-i*.7);else if(effect==='drift')p+=.23*Math.sin(phase*Math.PI*2);else if(effect==='pulse')alpha*=.68+.32*Math.sin(phase*Math.PI*2)**2;else if(effect==='breathe')alpha*=.62+.38*(.5+.5*Math.sin(phase*Math.PI*2));const c=effect==='individual'?state.colors[i]:sample(stops,p);ctx.globalAlpha=alpha;ctx.shadowColor=c;ctx.shadowBlur=state.glow*(small?18:45);text(WORD[i],W/2+(i-3)*step,center,font,c,800,'center');ctx.shadowBlur=0;ctx.globalAlpha=1;}}
 function draw(t=0){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);buttons=[];if(mode==='display'){word(t);return;}if(!open){if(mode==='preview')word(t);return;}
 // Both glass editors are unmirrored; the physical display handles both faces.
 ctx.save();ctx.fillStyle='rgba(13,17,24,.94)';ctx.beginPath();ctx.roundRect(32,18,1472,540,26);ctx.fill();if(mode==='popup'||mode==='overlay'){text('Lighting settings',W/2,78,56,'#f2f5fa',700,'center');const stops=colorStops(),phase=motionTime(t);for(let i=0;i<WORD.length;i++){ctx.fillStyle=state.effect==='individual'?state.colors[i]:sample(stops,i/WORD.length-(state.effect==='flow'?phase:0));ctx.fillRect(435+i*96,117,82,24);}}else word(t,true);button('Done',1300,36,160,68,close);
 text(canEdit()?source:'Shared lighting unavailable / connecting…',72,38,24,'#b6c1d2');
 button('Effect: '+state.effect,70,180,350,68,()=>cycle('effect',effects));button('Palette: '+state.palette,435,180,380,68,()=>cycle('palette',presets));button('Speed '+state.speed.toFixed(2)+'×',830,180,315,68,()=>cycle('speed',[.65,1,1.5,2,.25,.5]));button(state.reverse?'← Reverse':'→ Forward',1160,180,300,68,()=>update('reverse',!state.reverse));
 button('Glow '+Math.round(state.glow*100)+'%',70,262,350,68,()=>cycle('glow',[.45,.7,1,0,.2]));button('Light '+Math.round(state.brightness*100)+'%',435,262,380,68,()=>cycle('brightness',[1,.8,.6,.4]));button('Reset',830,262,315,68,()=>{state=defaults();hex='';publish();});text('Choose letter',1170,296,26,'#b6c1d2');
 for(let i=0;i<WORD.length;i++)button(WORD[i]+' '+(i+1),70+i*199,344,184,65,()=>{selected=i;hex='';},selected===i);
 const swatches=['#ffffff','#ff416b','#ff9648','#ffd86a','#69f5ac','#4fceff','#627dff','#b277ff','#f39de5','#9ca3af'];for(let i=0;i<swatches.length;i++){const x=70+i*99;ctx.fillStyle=swatches[i];ctx.fillRect(x,432,82,66);if(state.colors[selected].toLowerCase()===swatches[i]){ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.strokeRect(x-3,429,88,72);}buttons.push({x,y:432,w:82,h:66,fn:()=>setColor(swatches[i])});}
 text('HEX: '+(hex||state.colors[selected]),1090,449,30);text('Type 6 hex digits + Enter',1090,486,24,'#b6c1d2');text(mode==='popup'?'Changes update the shared glass sign.':'Click a swatch or type a color. Done restores the clean sign.',70,532,24,'#b6c1d2');ctx.restore();}
 function click(x,y){if(mode==='display'||!Number.isFinite(x)||!Number.isFinite(y))return;if(!open){open=true;invalidate();return;}const b=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(canEdit()||b?.fn===close)b?.fn();invalidate();}
 function key(k){if(mode==='display')return;if(k==='Escape'){close();return;}if(!canEdit())return;if(!open){if(k==='Enter'){open=true;invalidate();}return;}if(k==='Enter'){if(hex.length===6)setColor('#'+hex);else if(!hex)close();}else if(k==='Backspace')hex=hex.slice(0,-1);else if(/^[0-9a-f]$/i.test(k)&&hex.length<6)hex+=k;else if(k==='ArrowLeft'||k==='ArrowRight')selected=(selected+(k==='ArrowLeft'?6:1))%7;invalidate();}
 return {draw,click,key,loadApi,close,applyState(value){const next=normalizeState(value);if(next){state=next;invalidate();return true;}return false;},dispose(){disposed=true;},get state(){return structuredClone(state)},get open(){return open},get source(){return source}};
}
export async function connectRGBKun(sign){try{const [color,motion]=await Promise.all([import(RGBKUN+'color/index.js'),import(RGBKUN+'motion/index.js')]);sign.loadApi(color,motion);}catch(e){console.warn('BLCKLAB sign: RGBKun unavailable; using local fallback.',e);}}
