// Explicit local adapter versions. References are preferences, not grants or installed remote code.
export const ONE_VIEWS = Object.freeze({agenda:'1.0.0',calendar:'1.1.0',timeline:'1.0.0'});
export function viewReference(id, version) {
  return typeof id === 'string' && Object.hasOwn(ONE_VIEWS,id) && ONE_VIEWS[id] === version
    ? 'one-view:' + id + '@' + version : null;
}
export function changeViewReferences(current, id, version, operation) {
  const ref = viewReference(id,version);
  if (!ref || !['activate','remove'].includes(operation) || !Array.isArray(current) || !current.every(v=>typeof v==='string')) throw Error('Configuration de représentation invalide.');
  if (operation === 'remove') return current.filter(v=>v!==ref);
  return current.includes(ref) ? current.slice() : [...current,ref];
}
export async function verifyPublicView(id, version, fetcher = fetch) {
  if (!viewReference(id,version)) return false;
  const response = await fetcher('https://aime-one.omnibar.workers.dev/api/union', {
    method:'GET', redirect:'error', signal:AbortSignal.timeout(8000), headers:{Accept:'application/json'},
  });
  if (!response.ok) return false;
  const c = await response.json();
  return c?.protocol === 'aime-one/union/v1' && c?.mode === 'catalogue-only' &&
    Array.isArray(c.instruments) && c.instruments.some(t=>t?.id===id && t.version===version &&
      t.state==='available' && t.license==='AIME-Demo' &&
      Array.isArray(t.bindings) && t.bindings.some(b=>b.id==='events' && b.required===true));
}
