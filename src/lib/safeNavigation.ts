// Pure safe navigation helpers, no network requests.
export function safeLocalPath(raw:unknown):string|null{
 if(typeof raw!=='string'||!raw.startsWith('/')||raw.startsWith('//')||/[\\\x00-\x20\x7f]/.test(raw))return null;
 try{const base='https://union.invalid',u=new URL(raw,base);if(u.origin!==base||u.username||u.password||u.pathname.startsWith('//'))return null;return u.pathname+u.search+u.hash}catch{return null}
}
export function videoDestination(raw:unknown):{link:string;embed:string|null}|null{
 if(typeof raw!=='string'||raw.length>2048||!raw.trim())return null;
 let u:URL;try{u=new URL(raw)}catch{return null}
 if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
 const host=u.hostname.toLowerCase(),path=u.pathname;
 let id:string|null=null;
 if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(host)){
  id=path==='/watch'?u.searchParams.get('v'):path.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})\/?$/)?.[1]||null;
 }else if(host==='youtu.be')id=path.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1]||null;
 if(id&&/^[A-Za-z0-9_-]{11}$/.test(id))return {link:u.href,embed:'https://www.youtube-nocookie.com/embed/'+id};
 if(['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(host)){
  const v=path.match(/^\/(?:video\/)?([0-9]{1,15})\/?$/)?.[1];if(v)return {link:u.href,embed:'https://player.vimeo.com/video/'+v};
 }
 return {link:u.href,embed:null};
}
