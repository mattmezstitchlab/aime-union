export const memoryCategories=['story','skill','recipe','memory'] as const;
export type MemoryCategory=typeof memoryCategories[number];
export type MemoryNode={id:number;title:string;category:MemoryCategory;text:string;date:string;revision:number};
export function memoryNodes(rows:readonly {id:number;workspace_id:number;kind:string;visibility:string;content:Record<string,unknown>}[],workspaceId:number):MemoryNode[]{
 return rows.flatMap(p=>{
 if(p.workspace_id!==workspaceId||p.kind!=='memoria-entry'||p.visibility!=='private'||p.content.version!==1||typeof p.content.revision!=='number'||!Number.isSafeInteger(p.content.revision)||p.content.revision<1)return [];
 const e=p.content.entry as Partial<MemoryNode>|undefined;
 if(!e||typeof e.title!=='string'||typeof e.text!=='string'||!memoryCategories.includes(e.category as MemoryCategory)||typeof e.date!=='string')return [];
 if(e.date&&(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!Number.isFinite(Date.parse(e.date))||new Date(e.date).toISOString().slice(0,10)!==e.date))return [];
 return [{id:p.id,title:e.title,text:e.text,category:e.category as MemoryCategory,date:e.date,revision:p.content.revision}];
 }).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.id-b.id);
}
