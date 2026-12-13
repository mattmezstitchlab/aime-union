import {visualSettings} from './_journal-visual.js';
import {editorialSettings} from './_editorial.js';
export const JOURNAL_KIND='journal-draft';
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.trim().length>max||(required&&!v.trim()))throw Error('Champ éditorial invalide.');return v.trim()};
export function validateJournal(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Brouillon invalide.');
 const context=text(raw.context,100,true);
 if(!/^(univers|metiers):[a-z0-9-]+$/.test(context))throw Error('Contexte invalide.');
 if(!['pratique','editorial','professionnel'].includes(raw.tone))throw Error('Ton invalide.');
 return {context,title:text(raw.title,160,true),notes:text(raw.notes??'',3000),tone:raw.tone,...editorialSettings(raw),...visualSettings(raw),body:text(raw.body,24000,true)};
}
export const JOURNAL_HISTORY_LIMIT=5;
export function journalHistory(current){
 if(!current)return [];
 if(current.version!==1||!Number.isSafeInteger(current.revision)||current.revision<1)throw Error('Version de brouillon invalide.');
 const history=current.history??[];
 if(!Array.isArray(history)||history.length>JOURNAL_HISTORY_LIMIT)throw Error('Historique invalide.');
 const seen=new Set();
 return history.map(h=>{
  if(!h||!Number.isSafeInteger(h.revision)||h.revision<1||h.revision>=current.revision||seen.has(h.revision)||typeof h.archived_at!=='string'||!Number.isFinite(Date.parse(h.archived_at)))throw Error('Historique invalide.');
  seen.add(h.revision);return {revision:h.revision,archived_at:h.archived_at,article:validateJournal(h.article)};
 });
}
export function nextJournal(current,raw,expected,now=new Date().toISOString()){
 const previous=current?.revision??0;
 if(!Number.isSafeInteger(previous)||previous<0||previous!==expected)throw Object.assign(Error('Le brouillon a changé. Rechargez-le.'),{conflict:true});
 const article=validateJournal(raw);
 const history=journalHistory(current);
 if(current)history.unshift({revision:previous,archived_at:now,article:validateJournal(current.article)});
 const result={version:1,revision:previous+1,article,history:history.slice(0,JOURNAL_HISTORY_LIMIT)};
 if(new TextEncoder().encode(JSON.stringify(result)).length>1000000)throw Error('Historique trop volumineux.');
 return result;
}
export function restoreJournal(current,revision,expected){
 if(!Number.isSafeInteger(revision)||revision<1)throw Error('Révision invalide.');
 const entry=journalHistory(current).find(h=>h.revision===revision);
 if(!entry)throw Error('Version indisponible.');
 return nextJournal(current,entry.article,expected);
}
export function markdownJournal(raw){
 const a=validateJournal(raw);
 return '# '+a.title+'\n\n'+a.body+'\n';
}
export function derivatives(raw){
 const a=validateJournal(raw);const paragraphs=a.body.split(/\n\s*\n/).map(x=>x.trim()).filter(x=>x&&!/^#{1,6}\s/.test(x));
 const excerpt=(s,max)=>{const chars=Array.from(s.replace(/\s+/g,' '));return chars.length<=max?chars.join(''):chars.slice(0,max-1).join('').replace(/\s+\S*$/,'')+'…'};
 const intro=paragraphs[0]||a.title;
 return {seoTitle:excerpt(a.title,60),seoDescription:excerpt(intro,155),instagram:a.title+'\n\n'+excerpt(intro,350),linkedin:a.title+'\n\n'+excerpt(paragraphs.slice(0,2).join(' '),700),newsletterSubject:a.title,newsletterIntro:excerpt(intro,500)};
}
