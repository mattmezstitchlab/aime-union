import {portalAction,type PortalAction} from './portalActions.ts';
export const PORTAL_OPEN='aime:portal-open';
export type PortalKind='agenda'|'offers'|'resources'|'field'|'spaces'|'site'|'relations'|'fusion';
export type PortalRequest={kind:PortalKind;path:string;profession?:string;field?:string;space?:string;offer?:string;action?:PortalAction};
export function resolvePortal(path:string):PortalRequest|null{
 const [base,query='']=path.split('?');const p=new URLSearchParams(query);
 const context={path,profession:p.get('profession')||undefined,field:p.get('field')||undefined,space:p.get('space')||undefined,offer:p.get('offer')||undefined};
 const make=(kind:PortalKind):PortalRequest=>({...context,kind,action:portalAction(kind,p.get('action'))});
 if(base==='/espaces'&&p.get('creer')==='1')return null;
 if(base==='/fusion')return make('fusion');
 if(base==='/pro/mini-site')return make('site');
 if(base==='/relations')return make('relations');
 if(base==='/agenda-personnel')return make('agenda');
 if(base==='/booking')return make('offers');
 if(base==='/shop')return make('resources');
 if(base==='/espaces')return make(context.field?'field':'spaces');
 return null;
}
export function openPortal(path:string){const request=resolvePortal(path);if(!request||window.self!==window.top)return false;window.dispatchEvent(new CustomEvent(PORTAL_OPEN,{detail:request}));return true}
