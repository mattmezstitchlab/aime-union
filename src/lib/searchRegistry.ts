// Deterministic local search. No AI, external index, or stored search history.
export type SearchGroup='instrument'|'space'|'universe'|'profession';
export type SearchItem={id:string;group:SearchGroup;label:string;detail:string;path:string;keywords?:string[];spaceId?:number};
export type SearchSpace={id:number;title:string;universe:string;slug:string};
export type SearchUniverse={id:string;label:string;summary:string;instruments:string[]};
export type SearchProfession={id:string;label:string;family:string;fields:string[];offers:string[]};
export function normalizeSearch(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[^a-z0-9]+/g,' ').trim()}
export function rankSearch(items:readonly SearchItem[],query:string,limit=8):SearchItem[]{
 const q=normalizeSearch(query);if(!q)return [];
 const tokens=q.split(' ').filter(Boolean);
 return items.map(item=>{const title=normalizeSearch(item.label),detail=normalizeSearch(item.detail),extra=normalizeSearch((item.keywords||[]).join(' ')),all=title+' '+detail+' '+extra;
 const matches=tokens.every(t=>all.includes(t));const score=!matches?-1:title===q?100:title.startsWith(q)?80:title.includes(q)?60:tokens.every(t=>title.includes(t))?45:detail.includes(q)?30:20;
 return {item,score}}).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.item.label.localeCompare(b.item.label,'fr')).slice(0,limit).map(x=>x.item)
}
const safeId=(s:string)=>/^[a-z0-9][a-z0-9-]*$/.test(s);
export function catalogSearch(universes:readonly SearchUniverse[],professions:readonly SearchProfession[]):SearchItem[]{
 return [...universes.filter(u=>safeId(u.id)).map((u):SearchItem=>({id:'universe:'+u.id,group:'universe',label:u.label,detail:'Univers · Découvrir',path:u.id==='mariage'?'/mariage':'/univers/'+u.id,keywords:[u.summary,...u.instruments]})),...professions.filter(p=>safeId(p.id)).map((p):SearchItem=>({id:'profession:'+p.id,group:'profession',label:p.label,detail:p.family+' · Modèle métier',path:'/metiers/'+p.id,keywords:[...p.fields,...p.offers]}))];
}
export function ownedSpaceSearch(spaces:readonly SearchSpace[],universes:readonly SearchUniverse[]):SearchItem[]{
 return spaces.filter(s=>Number.isSafeInteger(s.id)&&s.id>0&&typeof s.title==='string'&&typeof s.universe==='string').map(s=>({id:'space:'+s.id,group:'space',label:s.title,detail:(universes.find(u=>u.id===s.universe)?.label||s.universe)+' · Espace personnel',path:'/espaces?space='+s.id,spaceId:s.id}));
}
