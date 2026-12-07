import {loadContent} from './project-data.js';
import {mountCatalog} from './catalog.js';
const root=document.querySelector('#wall'),base=new URL('.',document.baseURI);
// Ready-to-run static catalog; no package build needed.
try{const {manifest,projects}=await loadContent(base);document.querySelector('header h1').textContent=manifest.openSource.title;document.querySelector('header p:last-child').textContent=manifest.openSource.intro;document.querySelector('header .kicker').textContent=manifest.site.brandDescription+' / BLCK LAB';document.querySelector('footer').textContent=manifest.openSource.signature+' '+manifest.footer.heading.first+' '+manifest.footer.heading.second;mountCatalog(root,projects);document.querySelector('#count').textContent=`${String(projects.length).padStart(2,'0')} projects`;
}catch{const status=document.querySelector('#status');if(status)status.textContent='Interactive catalog unavailable; reload to retry.'}
