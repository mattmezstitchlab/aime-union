import type {MemoryNode} from './memoryView';
const labels={story:'Récit de vie',skill:'Savoir-faire',recipe:'Recette',memory:'Souvenir'};
export function heritageArchive(nodes:readonly MemoryNode[],ids:readonly number[]){
 const selected=new Set(ids);
 const entries=nodes.filter(n=>selected.has(n.id)).map(n=>({title:n.title,category:n.category,date:n.date,text:n.text}));
 if(!entries.length)throw Error('Choisissez au moins un souvenir enregistré.');
 return {version:1,type:'union-heritage',entries};
}
export function heritageText(archive:ReturnType<typeof heritageArchive>){
 return ['MON CARNET DE TRANSMISSION','',...archive.entries.flatMap(e=>[e.title,labels[e.category]+' · '+(e.date||'Date non renseignée'),'',e.text,'','──────────',''])].join('\n');
}
