import {loadContent} from '../tessiox-wall/project-data.js';
import {mountCatalog} from '../tessiox-wall/catalog.js';
import {mountProfile} from './profile.js';
import {filterProjects} from './search.js';
const root=document.querySelector('#catalog'),status=document.querySelector('#status'),search=document.querySelector('#search');
for(const button of document.querySelectorAll('[data-section]'))button.addEventListener('click',()=>document.getElementById(button.dataset.section)?.scrollIntoView({block:'start'}));
try {
 const {manifest,projects}=await loadContent();
 const put=(selector,value)=>{document.querySelector(selector).textContent=value;};
 put('#home h1',manifest.hero.greeting+' '+manifest.hero.displayName+'.');
 document.querySelector('.wordmark').firstChild.textContent=manifest.site.brandDescription+' ';
 put('#home .lead','Computer Scientist');put('#home .lead + p',manifest.hero.stories[0]);
 put('#craft h2',manifest.openSource.title);put('#craft .section-head + p',manifest.openSource.intro);
 put('footer span:first-child',manifest.openSource.signature);put('footer span:last-child',manifest.footer.heading.first+' '+manifest.footer.heading.second+' '+manifest.footer.signoff);
 try {const bioPath=manifest.about.markdown;if(typeof bioPath!=='string'||!/^about\.md$/.test(bioPath))throw Error('Invalid biography path');
 const bio=await fetch(new URL('../../'+bioPath,document.baseURI),{credentials:'omit',cache:'no-cache'});if(bio.ok)mountProfile(document.querySelector('#bio'),await bio.text(),projects);else put('#bio','Biography unavailable.');}catch{put('#bio','Biography unavailable.');}

 function render(){const matches=filterProjects(projects,search.value);status.textContent=`${matches.length} of ${projects.length} projects`;if(matches.length)mountCatalog(root,matches);else root.replaceChildren();}
 search.addEventListener('input',render);render();
}catch{status.textContent='Project catalog unavailable. Reload the desktop to try again.';search.disabled=true;}
