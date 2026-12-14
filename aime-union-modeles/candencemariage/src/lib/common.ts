import type { Details, Guest, Moment } from './types';

export const money = (n:number) => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:2,minimumFractionDigits:0}).format(n);
export const dateLabel = (value:string, weekday=true) => {
  if (!value) return '';
  const date = new Date(value.slice(0,10)+'T12:00:00');
  if (isNaN(date.valueOf())) return '';
  const result = date.toLocaleDateString('fr-FR',{weekday:weekday?'long':undefined,day:'numeric',month:'long',year:'numeric'});
  return result.charAt(0).toUpperCase()+result.slice(1);
};
export const hour = (time:string) => time ? time.replace(':','h') : '';
export const couple = (d:Pick<Details,'first'|'second'>) => [d.first.trim(), d.second.trim()].filter(Boolean).join(' & ');
export const sorted = (moments:Moment[]) => [...moments].sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
export const initials = (name:string) => name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase();
export const errorText = (e:unknown) => e instanceof Error ? e.message : 'Une erreur est survenue. Réessayez.';
export const normalize = (s:string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const invitationUrl = (id:string, access:string, slug?:string) => `${window.location.origin}/?${slug?'mariage='+encodeURIComponent(slug)+'&':''}invitation=${id}#acces=${access}`;
export function attendance(guests:Guest[]) {
  const yes=guests.filter(g=>g.status==='yes');
  const adults=yes.reduce((n,g)=>n+(g.extra?.adults??1),0);
  const kids=yes.reduce((n,g)=>n+(g.extra?.kids??0),0);
  return {adults,kids,total:adults+kids,pending:guests.filter(g=>g.status==='pending').length};
}
export function exportReplies(guests:Guest[]){
  const rows=[['Nom','Présence','Adultes','Enfants','Régime','Brunch','Chanson','Message','Réponse'],...guests.map(g=>[g.name,g.status==='yes'?'Oui':'Non',g.extra?.adults??(g.status==='yes'?1:0),g.extra?.kids??0,g.diet,g.extra?.brunch===undefined?'':g.extra.brunch?'Oui':'Non',g.song,g.extra?.message??'',g.responded_at?dateLabel(g.responded_at,false):''])];
  const text=rows.map(row=>row.map(v=>'"'+String(v).replace(/^(\s*[=+@-])/u,"'$1").replace(/"/g,'""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}));a.download='cadence-reponses.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
let key = '';
const keyPattern=/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;
let spaces:Record<string,string> = {};
try { spaces=JSON.parse(localStorage.getItem('cadence.spaces')||'{}')||{}; } catch { /* Private browsing */ }
export function organizerKey() {
  if(key) return key;
  const access = new URLSearchParams(window.location.hash.slice(1)).get('espace');
  if (access && keyPattern.test(access)) {
    key = access;
    history.replaceState(null, '', window.location.pathname);
  }
  try { key ||= localStorage.getItem('cadence.organizer') || ''; } catch { /* Private browsing */ }
  if(!keyPattern.test(key))key=crypto.randomUUID();
  try { localStorage.setItem('cadence.organizer',key); } catch { /* The private link can still restore this space. */ }
  return key;
}
export function otherWeddings(){
  return Object.entries(spaces).filter(([id,name])=>id!==organizerKey() && keyPattern.test(id) && typeof name==='string');
}
export function activateWedding(id:string, current:Details){
  const label=[couple(current),dateLabel(current.date,false)].filter(Boolean).join(' · ');
  spaces={...spaces,[organizerKey()]:label||'Notre mariage'};
  delete spaces[id];
  key=id;
  try {
    localStorage.setItem('cadence.spaces',JSON.stringify(spaces));
    localStorage.setItem('cadence.organizer',key);
  } catch { /* Private links still work if storage is disabled. */ }
}
export async function request<T>(url:string, method='GET', data?:unknown, guestToken?:string):Promise<T> {
  const headers:Record<string,string> = {};
  if (data) headers['Content-Type']='application/json';
  headers.Authorization=`Bearer ${guestToken ?? organizerKey()}`;
  let res:Response;
  try {res = await fetch(url,{method,headers,cache:'no-store',body:data ? JSON.stringify(data) : undefined});}
  catch {throw new Error('Connexion interrompue. Vérifiez votre réseau et réessayez.');}
  const result = await res.json().catch(()=>null);
  if (!res.ok || !result) throw new Error(result?.error || 'Impossible de récupérer les informations. Veuillez réessayer.');
  return result as T;
}
export async function preparePhoto(file:File) {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error('Choisissez une photo JPG, PNG ou WebP.');
  if (file.size>24_000_000) throw new Error('Cette photo dépasse 24 Mo. Choisissez une photo plus légère.');
  const photo = await createImageBitmap(file).catch(()=>{ throw new Error('La photo n’a pas pu être lue. Essayez un autre fichier.'); });
  const ratio = Math.min(2200 / photo.width, 1800 / photo.height, 1);
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(photo.width*ratio); canvas.height=Math.round(photo.height*ratio);
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(photo,0,0,canvas.width,canvas.height); photo.close();
  const url=canvas.toDataURL('image/jpeg',.88);
  return url.length<3850000 ? url : canvas.toDataURL('image/jpeg',.68);
}
