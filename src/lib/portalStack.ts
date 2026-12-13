export function stackVisible<T extends {path:string}>(entries:readonly T[],active:string|null,pinned:string|null):string[]{if(!active||!entries.some(e=>e.path===active))return [];return pinned&&pinned!==active&&entries.some(e=>e.path===pinned)?[pinned,active]:[active]}
export function stackPin(previous:string|null,active:string){return previous===active?null:active}
