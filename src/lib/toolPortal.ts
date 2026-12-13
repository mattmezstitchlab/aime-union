export const PORTAL_OPEN='aime:portal-open';
export type PortalKind='agenda'|'offers'|'resources'|'field'|'spaces'|'site'|'relations'|'fusion';
export type PortalRequest={kind:PortalKind;path:string;profession?:string;field?:string;space?:string;offer?:string};
export function resolvePortal(path:string):PortalRequest|null{
 const [base,query='']=path.split('?');const p=new URLSearchParams(query);
 const context={path,profession:p.get('profession')||undefined,field:p.get('field')||undefined,space:p.get('space')||undefined,offer:p.get('offer')||undefined};
 if(base==='/fusion')return {...context,kind:'fusion'};
 if(base==='/pro/mini-site')return {...context,kind:'site'};
 if(base==='/relations')return {...context,kind:'relations'};
 if(base==='/agenda-personnel')return {...context,kind:'agenda'};
 if(base==='/booking')return {...context,kind:'offers'};
 if(base==='/shop')return {...context,kind:'resources'};
 if(base==='/espaces')return {...context,kind:context.field?'field':'spaces'};
 return null;
}
export function openPortal(path:string){const request=resolvePortal(path);if(!request)return false;window.dispatchEvent(new CustomEvent(PORTAL_OPEN,{detail:request}));return true}
