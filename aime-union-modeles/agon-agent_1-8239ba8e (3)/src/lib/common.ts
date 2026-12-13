import type { Details, Moment } from './types';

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
let key = '';
export function organizerKey() {
  if(key) return key;
  const access = new URLSearchParams(window.location.hash.slice(1)).get('espace');
  if (access && /^[a-f0-9-]{36}$/.test(access)) {
    key = access;
    history.replaceState(null, '', window.location.pathname);
  }
  try { key ||= localStorage.getItem('cadence.organizer') || ''; } catch { /* Private browsing */ }
  key ||= crypto.randomUUID();
  try { localStorage.setItem('cadence.organizer',key); } catch { /* The private link can still restore this space. */ }
  return key;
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
