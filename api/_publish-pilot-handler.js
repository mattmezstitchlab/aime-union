import {HttpError} from './_permissions.js';
import {getServiceSupabase} from './_supabase.js';
import {pilotConfig,matchesPilot,prepareSnapshot,readSnapshot,SNAPSHOT_KEY} from './_publish-pilot.js';
export function exchangeTopics(value){if(!Array.isArray(value)||value.length>12||value.some(v=>typeof v!=='string'||!v.trim()||v.trim().length>80))throw new HttpError(400,'Sujets invalides.');return [...new Set(value.map(v=>v.trim()))]}
export function publicExchange(raw){try{return raw?.version===1?{offers:exchangeTopics(raw.offers),seeks:exchangeTopics(raw.seeks)}:{offers:[],seeks:[]}}catch{return {offers:[],seeks:[]}}}
const runtime=req=>({...process.env,...(req.runtimeEnv||{})});
const fields='id,owner_user_id,slug,title,universe,status,branding';
const lookup=async(db,config)=>{const r=await db.from('workspaces').select(fields).eq('id',config.id).eq('owner_user_id',config.owner_user_id).eq('slug',config.slug).maybeSingle();if(r.error)throw new HttpError(503,'Vitrine indisponible.');return r.data};
const siteRow=async(db,wid)=>{const r=await db.from('publications').select('id,content').eq('workspace_id',wid).eq('kind','site').eq('visibility','private').limit(2);if(r.error)throw new HttpError(503,'Vitrine indisponible.');if(r.data?.length!==1)throw new HttpError(409,'Un seul brouillon privé enregistré est requis.');return r.data[0]};
export async function publicPilot(req,res,{service=getServiceSupabase}={}){
 const config=pilotConfig(runtime(req));res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');
 if(!config||req.query.workspace!==config.slug)throw new HttpError(404,'Vitrine indisponible.');
 const db=await service();if(!db)throw new HttpError(503,'Vitrine indisponible.');
 const space=await lookup(db,config);if(!matchesPilot(space,config))throw new HttpError(404,'Vitrine indisponible.');
 let result;try{const row=await siteRow(db,space.id);result=readSnapshot(row.content?.[SNAPSHOT_KEY],space)}catch{throw new HttpError(404,'Vitrine indisponible.')}
 return res.status(200).json(result);
}
// Directory only projects an explicitly indexed, valid public snapshot.
export async function publicDirectory(req,res,{service=getServiceSupabase}={}){
 res.setHeader('Cache-Control','no-store');
 const config=pilotConfig(runtime(req));if(!config)return res.status(200).json({entries:[],mode:'pilot-disabled'});
 const db=await service();if(!db)throw new HttpError(503,'Registre indisponible.');
 const space=await lookup(db,config);if(!matchesPilot(space,config))return res.status(200).json({entries:[],mode:'pilot'});
 const row=await siteRow(db,space.id).catch(e=>{if(e.status===409)return null;throw e});
 if(!row?.content?.[SNAPSHOT_KEY]||row.content[SNAPSHOT_KEY].directory!==true)return res.status(200).json({entries:[],mode:'pilot'});
 let published;try{published=readSnapshot(row.content[SNAPSHOT_KEY],space)}catch{return res.status(200).json({entries:[],mode:'pilot'})}
 const site=published.workspace;const blocks=published.publications[0].content.blocks;
 const hero=blocks.find(b=>b.type==='hero');const city=hero?.profile?.location||'';
 return res.status(200).json({mode:'pilot',entries:[{slug:site.slug,title:site.title,universe:site.universe,city,profession:hero?.profile?.role||'',description:hero?.subtitle||'',...publicExchange(row.content[SNAPSHOT_KEY].exchange)}]});
}
export async function handlePublishPilot({req,db,user,body,res}){
 if(body.action!=='site-publish-pilot')return false;
 res.setHeader('Cache-Control','private, no-store');
 if(!user?.id||user.is_anonymous===true)throw new HttpError(403,'Compte requis.');
 const config=pilotConfig(runtime(req));
 if(!config||user.id!==config.owner_user_id||body.workspace_id!==config.id){
  if(body.operation==='status'){res.status(200).json({enabled:false});return true}
  throw new HttpError(403,'Publication pilote non activée pour cet espace.');
 }
 const space=await lookup(db,config);if(!matchesPilot(space,config))throw new HttpError(403,'Espace non éligible.');
 if(body.operation==='status'){const row=await siteRow(db,space.id).catch(()=>null);res.status(200).json({enabled:true,published:!!row?.content?.[SNAPSHOT_KEY],indexed:row?.content?.[SNAPSHOT_KEY]?.directory===true,exchange:publicExchange(row?.content?.[SNAPSHOT_KEY]?.exchange)});return true}
 const row=await siteRow(db,space.id);
 if(body.operation==='preview'){
  let snapshot;try{snapshot=prepareSnapshot(space,row.content)}catch(e){throw new HttpError(400,e.message)}
  res.status(200).json({snapshot,published:!!row.content[SNAPSHOT_KEY]});return true;
 }
 if(!['publish','withdraw','index','unindex','exchange-publish','exchange-withdraw'].includes(body.operation)||body.confirmed!==true)throw new HttpError(400,'Confirmation requise.');
 const content={...row.content};
 if(body.operation==='publish'){
  let snapshot;try{snapshot=prepareSnapshot(space,row.content)}catch(e){throw new HttpError(400,e.message)}
  if(JSON.stringify(body.snapshot)!==JSON.stringify(snapshot))throw new HttpError(409,'Le contenu a changé. Vérifiez le nouvel aperçu.');
  content[SNAPSHOT_KEY]=snapshot;
 }else if(body.operation==='exchange-publish'||body.operation==='exchange-withdraw'){
  if(!content[SNAPSHOT_KEY])throw new HttpError(409,'Publiez d’abord une vitrine.');
  if(body.operation==='exchange-publish'){
   if(content[SNAPSHOT_KEY].directory!==true)throw new HttpError(409,'Référencez d’abord votre vitrine dans ATLAS.');
   const offers=exchangeTopics(body.offers),seeks=exchangeTopics(body.seeks);
   if(!offers.length&&!seeks.length)throw new HttpError(400,'Choisissez au moins un sujet.');
   content[SNAPSHOT_KEY]={...content[SNAPSHOT_KEY],exchange:{version:1,offers,seeks}};
  }else{const next={...content[SNAPSHOT_KEY]};delete next.exchange;content[SNAPSHOT_KEY]=next;}
 }else if(body.operation==='index'||body.operation==='unindex'){
  if(!content[SNAPSHOT_KEY])throw new HttpError(409,'Publiez d’abord une vitrine.');
  try{readSnapshot(content[SNAPSHOT_KEY],space)}catch{throw new HttpError(409,'Vitrine publique invalide.');}
  content[SNAPSHOT_KEY]={...content[SNAPSHOT_KEY],directory:body.operation==='index'};if(body.operation==='unindex')delete content[SNAPSHOT_KEY].exchange;
 }else delete content[SNAPSHOT_KEY];
 const result=await db.from('publications').update({content}).eq('id',row.id).eq('workspace_id',space.id).eq('kind','site').eq('visibility','private').eq('content',JSON.stringify(row.content)).select('id');
 if(result.error)throw new HttpError(503,'Enregistrement impossible.');if(!result.data?.length)throw new HttpError(409,'Le brouillon a changé. Réessayez.');
 res.status(200).json({published:!!content[SNAPSHOT_KEY],indexed:content[SNAPSHOT_KEY]?.directory===true,exchange:publicExchange(content[SNAPSHOT_KEY]?.exchange)});return true;
}
