// Presentation adapter for the canonical About Markdown. No HTML injection.
const DEVICON_BASE='https://cdn.jsdelivr.net/gh/devicons/devicon@v2.18.0/icons/';
const stackIconPaths={
  typescript: 'typescript/typescript-original.svg',
  javascript: 'javascript/javascript-original.svg',
  php: 'php/php-original.svg',
  java: 'java/java-original.svg',
  python: 'python/python-original.svg',
  c: 'c/c-original.svg',
  'c++': 'cplusplus/cplusplus-original.svg',
  html: 'html5/html5-original.svg',
  css: 'css3/css3-original.svg',
  react: 'react/react-original.svg',
  'vue 3': 'vuejs/vuejs-original.svg',
  laravel: 'laravel/laravel-original.svg',
  // Phalcon and the two BLCK LAB engines use text fallback unless artwork
  // is explicitly approved and included in this whitelist.
  fastapi: 'fastapi/fastapi-original.svg',
  'spring boot': 'spring/spring-original.svg',
  flutter: 'flutter/flutter-original.svg',
  android: 'android/android-original.svg',
  ios: 'apple/apple-original.svg',
  git: 'git/git-original.svg',
  github: 'github/github-original.svg',
  npm: 'npm/npm-original-wordmark.svg',
  'vs code': 'vscode/vscode-original.svg',
  postgresql: 'postgresql/postgresql-original.svg',
  mysql: 'mysql/mysql-original-wordmark.svg',
  mongodb: 'mongodb/mongodb-original.svg',
  firebase: 'firebase/firebase-plain.svg',
  docker: 'docker/docker-original.svg',
  linux: 'linux/linux-original.svg',
  windows: 'windows11/windows11-original.svg',
  'amazon web services (aws)': 'amazonwebservices/amazonwebservices-original-wordmark.svg',
  webgl: 'webgl/webgl-original.svg',
};
const marks={
    typescript: 'TS', javascript: 'JS', php: 'PHP', java: 'Java', python: 'Py', c: 'C', 'c++': 'C++',
    html: '5', css: '3', react: 'Re', 'vue 3': 'Vue', laravel: 'L', phalcon: 'P',
    fastapi: 'API', 'spring boot': 'SB', flutter: 'Fl', android: 'Ad', ios: 'iOS', git: 'Git', github: 'GH', npm: 'npm', 'vs code': 'VS',
    postgresql: 'PG', mysql: 'My', mongodb: 'MG', firebase: 'FB', docker: 'DK', linux: 'Li', windows: 'Win',
    'amazon web services (aws)': 'AWS', webgl: 'GL', webgpu: 'GPU', vr: 'VR', ar: 'AR', sekai64: 'Sk', anyo: 'An',
  };
const own=(obj,key)=>Object.hasOwn(obj,key)?obj[key]:undefined;
const localIcons={webgpu:'../../assets/profile-icons/webgpu.svg',vr:'../../assets/profile-icons/vr.svg',ar:'../../assets/profile-icons/ar.svg'};
export function stackIcon(name,projects=[]){
 const key=name.trim().toLowerCase();
 const project=['anyo','sekai64'].includes(key)?projects.find(p=>p.name.toLowerCase()===key):null;
 return {src:project?.artwork??own(localIcons,key)??(own(stackIconPaths,key)?DEVICON_BASE+stackIconPaths[key]:null),mark:own(marks,key)??name.slice(0,2).toUpperCase()};
}
// The 2D consumer still uses the original H2 group. Suppress it only in this presentation.
export function parseProfile(source){
 const sections={intro:[],stack:[],hobbies:[],drink:[],note:[],other:[]};let section='intro';
 for(const line of source.replace(/\r\n?/g,'\n').split('\n')){
  const text=line.trim();if(!text)continue;
  const heading=/^#{1,6}\s+(.+)$/.exec(text);
  if(heading){const key=heading[1].toLowerCase();section=key==='my stack'?'stack':key==='hobbies'?'hobbies':key==='favorite drink'?'drink':'other';continue;}
  if(/^You can call me\b/i.test(text)){sections.note.push(text);continue;}
  if(section==='stack'){sections.stack.push(text.replace(/^[-*+]\s+/,'').trim());continue;}
  sections[section].push(text);
 }
 return {intro:sections.intro.join(' '),stack:[...new Set(sections.stack.filter(Boolean))],hobbies:sections.hobbies.join(' '),drink:sections.drink.join(' '),note:sections.note.join(' '),other:sections.other.join(' ')};
}
function element(doc,tag,cls,text){const el=doc.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
function inline(doc,el,text){for(const part of text.split(/(\*\*[^*]+\*\*)/g)){if(part.startsWith('**')&&part.endsWith('**'))el.append(element(doc,'strong','',part.slice(2,-2)));else el.append(doc.createTextNode(part));}}
export function mountProfile(root,source,projects,doc=document){
 const data=parseProfile(source),fragment=doc.createDocumentFragment();
 if(data.intro)fragment.append(element(doc,'p','profile-intro',data.intro));
 if(data.stack.length){
  const section=element(doc,'section','profile-stack'),title=element(doc,'h3','','My Stack'),grid=element(doc,'ul','stack-grid');grid.setAttribute('aria-label','Technologies I use');
  for(const name of data.stack){const li=element(doc,'li','stack-item'),icon=element(doc,'span','stack-icon'),label=element(doc,'span','stack-label',name);const {src,mark}=stackIcon(name,projects);const fallback=element(doc,'span','stack-mark',mark);icon.append(fallback);
   if(src){const img=element(doc,'img','stack-logo');img.alt='';img.loading='eager';img.decoding='async';if(['github','ios'].includes(name.toLowerCase()))img.classList.add('light-ink');img.addEventListener('load',()=>{fallback.hidden=true;img.hidden=false;});img.addEventListener('error',()=>{img.hidden=true;fallback.hidden=false;});img.hidden=true;icon.append(img);img.src=src;}
   li.title=name;li.append(icon,label);grid.append(li);
  }section.append(title,grid);fragment.append(section);
 }
 const info=element(doc,'div','personal-grid');for(const [title,text] of [['Hobbies',data.hobbies],['Favorite drink',data.drink]]){if(!text)continue;const block=element(doc,'div','personal-item');block.append(element(doc,'h3','',title),element(doc,'p','',text));info.append(block);}if(info.childElementCount)fragment.append(info);
 if(data.note){const note=element(doc,'p','personal-note');inline(doc,note,data.note);fragment.append(note);}if(data.other){const p=element(doc,'p','profile-extra');inline(doc,p,data.other);fragment.append(p);}
 root.replaceChildren(fragment);return data;
}
