export function normalizeProjects(input){
 if(!Array.isArray(input))throw Error('Expected manifest.projects array');
 const result=[],ids=new Set();
 for(const item of input){
  if(item?.sample===true)continue;
  if(!item||typeof item!=='object')throw Error('Invalid project');
  for(const key of ['name','packageName','symbol','category','description'])if(typeof item[key]!=='string'||!item[key].trim())throw Error('Missing project '+key);
  if(ids.has(item.packageName))throw Error('Duplicate project: '+item.packageName);ids.add(item.packageName);
  if(!Array.isArray(item.tags)||item.tags.some(t=>typeof t!=='string'))throw Error('Invalid tags: '+item.packageName);
  if(typeof item.accent!=='string'||!/^\d{1,3} \d{1,3} \d{1,3}$/.test(item.accent)||item.accent.split(' ').some(v=>Number(v)>255))throw Error('Invalid accent: '+item.packageName);
  const p={...item};
  for(const key of ['sourceUrl','siteUrl'])if(p[key]!==undefined){const u=new URL(p[key]);if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsafe '+key);}
  if(p.screenshots!==undefined){if(!Array.isArray(p.screenshots))throw Error('Invalid screenshots');p.screenshots=p.screenshots.map(s=>{if(!s||typeof s.src!=='string'||typeof s.alt!=='string')throw Error('Invalid screenshot');return {...s};});}
  result.push(p);
 }
 if(!result.length)throw Error('Empty project catalog');return result;
}
// Manifest-relative public asset paths only. No traversal, external URLs or encoded separators.
export function safeAssetPath(path){const p=path.replace(/^\.\//,'');if(!p||p.split('/').some(s=>!s||s==='.'||s==='..'||!(/^[\w.-]+$/.test(s)))||!(/\.(png|webp|jpe?g|gif|avif)$/i.test(p)))throw Error('Unsafe screenshot path: '+path);return p;}

export function safeVideoPath(path){const p=path.replace(/^\.\//,'');if(!p||p.split('/').some(s=>!s||s==='.'||s==='..'||!(/^[\w.-]+$/.test(s)))||!(/\.(mp4|webm)$/i.test(p)))throw Error('Unsafe video path: '+path);return p;}
// Media is relative to the canonical repository, two levels above each surface.
export function sharedMediaPath(path,video=false){if(typeof path!=='string'||!path.startsWith('../../projects/')&&!path.startsWith('../../assets/'))return false;try{(video?safeVideoPath:safeAssetPath)(path.slice(6));return true;}catch{return false;}}
export function projectsFromManifest(manifest){
 if(manifest?.schemaVersion!==1||manifest.catalogAuthority!=='manifest')throw Error('Invalid canonical manifest');
 const resolve=(path,validate)=>{const p=validate(path);if(!p.startsWith('projects/')&&!p.startsWith('assets/'))throw Error('Media outside public directories');return '../../'+p;};
 return normalizeProjects(manifest.projects).map(p=>({...p,artwork:resolve(p.artwork,safeAssetPath),screenshots:(p.screenshots??[]).map(s=>({...s,src:resolve(s.src,safeAssetPath)})),...(p.video?{video:{...p.video,src:resolve(p.video.src,safeVideoPath),...(p.video.poster?{poster:resolve(p.video.poster,safeAssetPath)}:{})}}:{})}));
}
export async function loadContent(base=document.baseURI){const r=await fetch(new URL('../../manifest.json',base),{credentials:'omit',cache:'no-cache'});if(!r.ok)throw Error('Content unavailable');const manifest=await r.json();return {manifest,projects:projectsFromManifest(manifest)};}
