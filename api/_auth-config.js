// Shared browser/server validator: never serialize secret or service-role credentials.
export function publicAuthConfig(url,key){
 if(typeof url!=='string'||typeof key!=='string'||key.length>4096)return null;
 try{
  const u=new URL(url);
  if(u.username||u.password||u.search||u.hash||u.pathname!=='/')return null;
  if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(u.hostname)))return null;
  if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)){
   const parts=key.split('.');
   if(parts.length!==3||!parts.every(p=>/^[A-Za-z0-9_-]+$/.test(p)))return null;
   const body=JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));
   if(body.role!=='anon')return null;
  }
  return {url:u.origin,key};
 }catch{return null}
}
export function serverAuthConfig(env){return publicAuthConfig(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY)}
export function respondAuthConfig(res,env){
 const config=serverAuthConfig(env);
 res.setHeader('Cache-Control','no-store');
 return config?res.status(200).json(config):res.status(503).json({error:'Configuration de connexion indisponible.'});
}
