export const accountPaths=['/espaces','/atlas','/plus','/agenda-personnel','/booking','/relations','/shop','/control','/design-system','/journal-studio','/pro','/studio','/apercu'] as const;
export function isAccountPath(path:string){return accountPaths.some(p=>path===p||path.startsWith(p+'/'));}
export function safeSpace(value:unknown){return typeof value==='string'&&/^[1-9][0-9]{0,14}$/.test(value)&&Number.isSafeInteger(Number(value))?value:null;}
export function contextualRoute(path:string,space:string|null){return space&&['/booking','/shop'].includes(path)?path+'?space='+encodeURIComponent(space):path;}
export function backTarget(index:unknown){return typeof index==='number'&&Number.isInteger(index)&&index>0?'history':'/espaces';}
