import {readFileSync,lstatSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {exportReadme} from './readme-model.mjs';
export async function publishProfile({markdown,target,publicBase='',token,fetcher=fetch}){
 if(!/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(target??''))throw Error('Invalid destination repository');
 if(!token)throw Error('Set PROFILE_SYNC_TOKEN in the source repository Actions secrets');
 const rendered=exportReadme(markdown,publicBase).markdown;
 if(Buffer.byteLength(rendered)>512000)throw Error('Exported README exceeds 512 KB');
 const root='https://api.github.com/repos/'+target;
 async function request(path,options={}){return fetcher(root+path,{...options,redirect:'error',signal:AbortSignal.timeout(30000),headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'}})}
 const repo=await request('');if(!repo.ok)throw Error('Destination repository unavailable (HTTP '+repo.status+')');const meta=await repo.json();if(meta.private!==false||!meta.default_branch)throw Error('Destination must be a public repository with a default branch');
 const branch=meta.default_branch,path='/contents/README.md';const r=await request(path+'?ref='+encodeURIComponent(branch));let sha;
 if(r.ok){const current=await r.json();if(current.type!=='file'||current.encoding!=='base64'||!current.sha)throw Error('Destination README must be a regular file');if(Buffer.from(current.content,'base64').equals(Buffer.from(rendered)))return {changed:false};sha=current.sha;}else if(r.status!==404)throw Error('Could not read destination README (HTTP '+r.status+')');
 const result=await request(path,{method:'PUT',body:JSON.stringify({message:'docs: sync canonical portfolio README',content:Buffer.from(rendered).toString('base64'),branch,...(sha?{sha}:{})})});
 if(!result.ok)throw Error('Could not update destination README (HTTP '+result.status+'). Check token, branch protection or concurrent changes.');return {changed:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const file='README.md',stat=lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>512000)throw Error('Expected a regular README.md under 512 KB');const result=await publishProfile({markdown:readFileSync(file,'utf8'),target:process.env.PROFILE_TARGET,publicBase:process.env.PROFILE_PUBLIC_BASE,token:process.env.PROFILE_SYNC_TOKEN});console.log(result.changed?'Published README.md':'README already in sync')}catch(e){console.error(e.message);process.exitCode=1}}
