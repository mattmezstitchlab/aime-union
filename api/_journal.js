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
export function nextJournal(current,raw,expected){
 const previous=current?.revision??0;
 if(!Number.isSafeInteger(previous)||previous<0||previous!==expected)throw Object.assign(Error('Le brouillon a changé. Rechargez-le.'),{conflict:true});
 return {version:1,revision:previous+1,article:validateJournal(raw)};
}
export function derivatives(raw){
 const a=validateJournal(raw);const paragraphs=a.body.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 const excerpt=(s,max)=>{const chars=Array.from(s.replace(/\s+/g,' '));return chars.length<=max?chars.join(''):chars.slice(0,max-1).join('').replace(/\s+\S*$/,'')+'…'};
 const intro=paragraphs[0]||a.title;
 return {seoTitle:excerpt(a.title,60),seoDescription:excerpt(intro,155),instagram:a.title+'\n\n'+excerpt(intro,350),linkedin:a.title+'\n\n'+excerpt(paragraphs.slice(0,2).join(' '),700),newsletterSubject:a.title,newsletterIntro:excerpt(intro,500)};
}
