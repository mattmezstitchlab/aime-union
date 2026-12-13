import {resolveHero,validateSiteBindings} from './_causality.js';
import {readDraftHistory} from './_draft-history.js';
import {COMPONENTS} from './_components.js';
export const SNAPSHOT_KEY='public_snapshot';
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const cleanText=(v,max=4000)=>{if(v===undefined||v===null)return '';if(typeof v!=='string'||v.length>max)throw Error('Texte invalide ou trop long.');return v};
const validSlug=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,159}$/.test(v);
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const id=v=>Number.isSafeInteger(v)&&v>0;
const allowed=new Set(COMPONENTS.filter(c=>c.pilot).map(c=>c.id));
const asset=v=>{if(!v)return undefined;if(typeof v!=='string'||!/^\/images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(v))throw Error('Le pilote accepte uniquement les images publiques intégrées. Retirez les médias privés ou externes.');return v};
const fields=(src,keys)=>Object.fromEntries(keys.filter(k=>src[k]!=null).map(k=>[k,cleanText(src[k])]));
export function pilotConfig(env={}){
 if(env.UNION_PUBLIC_SITE_PILOT_ENABLED!=='true')return null;
 const parts=String(env.UNION_PUBLIC_SITE_PILOT_TARGET||'').split(':');
 if(parts.length!==3||!/^\d+$/.test(parts[0])||!id(Number(parts[0]))||!uuid(parts[1])||!validSlug(parts[2]))return null;
 return {id:Number(parts[0]),owner_user_id:parts[1],slug:parts[2]};
}
export function matchesPilot(space,config){return !!config&&space?.id===config.id&&space.owner_user_id===config.owner_user_id&&space.slug===config.slug&&space.status==='active'&&['professionnel','portefeuille'].includes(space.universe)}
function block(raw,title,resolve){
 if(!plain(raw)||!allowed.has(raw.type))throw Error('Bloc non autorisé dans le pilote (vidéo ou bloc inconnu).');
 if(resolve&&!validateSiteBindings({blocks:[raw]},'public'))throw Error('Remplacez les liens LIVE vers l’identité par du texte choisi pour publication.');
 const b=resolve?resolveHero(raw,{workspaceTitle:title,audience:'public'}):raw;
 const out={type:b.type,...fields(b,['eyebrow','title','body','subtitle','cta','email','address'])};
 if(['editorial','cards','timeline'].includes(b.layout))out.layout=b.layout;
 if(b.image)out.image=asset(b.image);
 if(b.profile!=null){if(!plain(b.profile))throw Error('Profil invalide.');out.profile=fields(b.profile,['name','role','location','description']);if(b.profile.photo)out.profile.photo=asset(b.profile.photo);}
 if(b.items!=null){if(!Array.isArray(b.items)||b.items.length>60)throw Error('Liste invalide.');out.items=b.items.map(x=>{if(!plain(x))throw Error('Élément invalide.');const item=fields(x,['title','meta','body']);if(x.image)item.image=asset(x.image);return item})}
 return out;
}
function projection(raw,resolve=false){
 if(!plain(raw)||!validSlug(raw.slug)||!['professionnel','portefeuille'].includes(raw.universe)||!Array.isArray(raw.blocks)||!raw.blocks.length||raw.blocks.length>60)throw Error('Vitrine pilote invalide.');
 const title=cleanText(raw.title,160);if(!title.trim())throw Error('Titre requis.');
 const accent=raw.accent||'#0a0a0a';if(typeof accent!=='string'||!/^#[0-9a-f]{6}$/i.test(accent))throw Error('Couleur invalide.');
 const blocks=raw.blocks.map(b=>block(b,title,resolve));
 const value={slug:raw.slug,universe:raw.universe,title,accent,blocks};
 if(new TextEncoder().encode(JSON.stringify(value)).length>250000)throw Error('Vitrine trop volumineuse.');
 return value;
}
export function prepareSnapshot(space,content){
 const revision=readDraftHistory(content).revision;
 return {version:1,sourceRevision:revision,site:projection({slug:space.slug,universe:space.universe,title:space.title,accent:space.branding?.accent,blocks:content?.blocks},true)};
}
export function readSnapshot(raw,space){
 if(!plain(raw)||raw.version!==1||!Number.isSafeInteger(raw.sourceRevision)||raw.sourceRevision<0)throw Error('Version publique invalide.');
 const site=projection(raw.site);
 if(site.slug!==space.slug||site.universe!==space.universe)throw Error('Destination modifiée.');
 return {workspace:{slug:site.slug,title:site.title,universe:site.universe,branding:{accent:site.accent},vocabulary:{},published:true},identity:null,organization:null,publications:[{id:1,title:site.title,summary:'',slug:'vitrine',kind:'site',content:{blocks:site.blocks}}],projects:[],agenda:[]};
}
