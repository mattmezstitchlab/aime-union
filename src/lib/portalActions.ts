export type PortalAction='view'|'create'|'edit';
export function portalActions(kind:string):PortalAction[]{switch(kind){case 'agenda':return ['view','create','edit'];case 'offers':case 'resources':return ['view','create'];case 'field':return ['view','edit'];default:return ['view']}}
export function portalAction(kind:string,value:string|null|undefined):PortalAction{return portalActions(kind).includes(value as PortalAction)?value as PortalAction:'view'}
