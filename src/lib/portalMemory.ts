export function rememberPortal<T extends {path:string}>(entries:T[],next:T,limit=8):T[]{return [...entries.filter(e=>e.path!==next.path),next].slice(-limit)}
