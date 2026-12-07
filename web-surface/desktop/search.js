export function filterProjects(projects,query='') {
 if(!Array.isArray(projects))throw new TypeError('Invalid catalog');
 const words=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);
 return projects.filter(p=>{const text=[p.name,p.symbol,p.category,p.packageName,p.description,...(p.tags??[])].join(' ').toLowerCase();return words.every(word=>text.includes(word));});
}
