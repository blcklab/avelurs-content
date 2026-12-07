// Shared browser/CLI/Actions model. Canonical Markdown is never mutated on export.
export function normalizePublicBase(value='') {
 if(!String(value).trim())return '';
 const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||/^(localhost|127\.|\[|0\.0\.0\.0)/i.test(u.hostname))throw Error('Use a public HTTPS content root, without credentials, query or fragment');
 return u.href.replace(/\/?$/,'/');
}
export function exportReadme(markdown,publicBase=''){
 if(typeof markdown!=='string'||!markdown.trim())throw Error('README must not be empty');
 const base=normalizePublicBase(publicBase),relative=[];
 function rewrite(url){
  if(!url||url.startsWith('#')||/^[a-z][a-z0-9+.-]*:/i.test(url)||url.startsWith('//'))return url;
  if(url.startsWith('/')||url.includes('\\')||/%(?:2e|2f|5c)/i.test(url)||url.split(/[/?#]/).includes('..'))throw Error('Use explicit public HTTPS URL for non-repository path: '+url);
  relative.push(url);if(!base)return url;
  const resolved=new URL(url,base);if(!resolved.href.startsWith(base))throw Error('Relative link escapes public base: '+url);return resolved.href;
 }
 let fence=null,comment=false;
 const output=markdown.split(/(\r?\n)/).map(line=>{
  if(/^\r?\n$/.test(line))return line;
  const marker=/^\s{0,3}(`{3,}|~{3,})/.exec(line);
  if(marker){if(!fence)fence=marker[1];else if(marker[1][0]===fence[0]&&marker[1].length>=fence.length)fence=null;return line}
  if(fence||/^ {4}|^\t/.test(line))return line;
  if(comment){if(line.includes('-->'))comment=false;return line}if(line.includes('<!--')&&!line.includes('-->')){comment=true;return line}
  // Preserve inline code and comments. Supports standard inline/reference Markdown and HTML href/src.
  return line.split(/(<!--.*?-->|`+[^`]*`+)/g).map((part,i)=>{
   if(i%2)return part;
   return part.replace(/(\]\(\s*)(<[^>\n]+>|(?:[^\s()]+|\([^()]*\))+)(?=\s|\))/g,(_,a,b)=>a+(b.startsWith('<')?'<'+rewrite(b.slice(1,-1))+'>':rewrite(b)))
    .replace(/^(\s{0,3}\[[^\]]+\]:\s*)(<[^>]+>|\S+)/g,(_,a,b)=>a+(b.startsWith('<')?'<'+rewrite(b.slice(1,-1))+'>':rewrite(b)))
    .replace(/(<[a-z][^>]*>)/gi,tag=>tag.replace(/(\s(?:href|src)\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,(_,a,b,c,d)=>{const q=b!==undefined?'"':c!==undefined?"'":'';return a+q+rewrite(b??c??d)+q}));
  }).join('');
 }).join('');
 if(relative.length&&!base)throw Error('Relative README links require a reviewed public HTTPS content root (e.g. '+relative[0]+')');
 return {markdown:output,relative:[...new Set(relative)]};
}
const escapeLabel=s=>String(s??'').replace(/[\\[\]|\n\r]/g,c=>c==='\n'||c==='\r'?' ': '\\'+c);
const https=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href.replace(/\(/g,'%28').replace(/\)/g,'%29'):''}catch{return ''}};
export function projectTable(projects,{artwork=false}={}){
 return ['| Project | Focus |','| --- | --- |',...projects.map(p=>{const name=escapeLabel(p.name),url=https(p.sourceUrl??p.github??p.links?.github??p.repository);const icon=artwork&&typeof p.artwork==='string'&&/^projects\/[\w./-]+$/.test(p.artwork)?`![${name}](${p.artwork}) `:'';return `| ${icon}${url?`[${name}](${url})`:name} | ${escapeLabel(p.description)} |`})].join('\n');
}
export function socialLinks(footer={}){
 const items=[...Object.entries(footer.social??{}).map(([label,href])=>({label,href})),...(footer.extraSocials??[])];return items.filter(p=>https(p.href)).map(p=>`[${escapeLabel(p.label)}](${https(p.href)})`).join(' · ');
}
export function badgeSnippet(label,value,color='blue'){
 const segment=s=>encodeURIComponent(String(s).replace(/-/g,'--').replace(/_/g,'__'));return `![${escapeLabel(label)}](https://img.shields.io/badge/${segment(label)}-${segment(value)}-${segment(color)}?style=flat-square)`;
}
