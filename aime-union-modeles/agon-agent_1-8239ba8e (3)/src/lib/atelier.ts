import { normalize, request } from './common';
import type { Draft, Settings } from './types';

export const fonts = {
  outfit: { title:'Outfit', note:'Une ligne nette et contemporaine.', display:'Outfit', body:'Outfit' },
  playfair: { title:'Playfair & Lato', note:'Un classique du faire-part.', display:'Playfair Display', body:'Lato' },
  cormorant: { title:'Cormorant & Nunito', note:'Une écriture fine et romantique.', display:'Cormorant Garamond', body:'Nunito' },
  fraunces: { title:'Fraunces & Outfit', note:'Des courbes chaleureuses.', display:'Fraunces', body:'Outfit' }
};
export const themes = {
  modern: { title:'Moderne blanc', note:'Épuré, lumineux, photo grand format.', primary:'#1a1a1a', accent:'#8c8c84', paper:'#ffffff', panel:'#f7f7f5', font:'outfit' },
  country: { title:'Champêtre chic', note:'Sauge, lin et lumière dorée.', primary:'#5c6e52', accent:'#b08958', paper:'#f3efe4', panel:'#faf8f1', font:'playfair' },
  minimal: { title:'Minimaliste', note:'Du blanc et beaucoup d’espace.', primary:'#1c1c1c', accent:'#8a8a84', paper:'#f7f7f5', panel:'#ffffff', font:'outfit' },
  boho: { title:'Bohème terracotta', note:'Terre cuite, sable et fleurs séchées.', primary:'#c4654a', accent:'#d9a36a', paper:'#f6ebe3', panel:'#fff8f2', font:'fraunces' },
  classic: { title:'Classique romantique', note:'Rose poudré, or pâle et italique.', primary:'#8d4a5b', accent:'#c4a27a', paper:'#f8f1f0', panel:'#fff9f8', font:'cormorant' }
} as const;
export const blocks = { hero:'En-tête', welcome:'Notre histoire', schedule:'Programme', practical:'Infos pratiques', rsvp:'Confirmation', gifts:'Liste & cagnotte', gallery:'Galerie', faq:'FAQ' };
export type Block = keyof typeof blocks;
export type Chapter = { when:string; title:string; text:string; photo:string };
export type Visual = {
  theme:keyof typeof themes; font:keyof typeof fonts; primary:string; accent:string;
  order:Block[]; hidden:Block[]; slug:string; countdown:boolean;
  text:Record<string,string>;
  stories:Chapter[]; hotels:{name:string;detail:string;url:string}[];
  photos:{photo:string;caption:string}[]; faq:{question:string;answer:string}[];
  questions:{ party:boolean; diet:boolean; brunch:boolean; message:boolean };
  icons:Record<string,string>; bank:boolean;
};
export type StudioDraft = Draft & {settings:Settings & {visual:Visual}};
export type StudioChange = (draft:StudioDraft)=>void;
export const slugify=(name:string)=>normalize(name.replace(/&/g,' et ')).replace(/[^a-z0-9]+/g,'-').replace(/^-+/,'').slice(0,64);
export function startDesign(d:Draft):StudioDraft {
  const { primary, accent, font }=themes.modern;
  const visual:Visual=d.settings.visual || {
    theme:'modern', primary, accent, font, order:Object.keys(blocks) as Block[], hidden:[], slug:'', countdown:true,
    text:{}, stories:[], hotels:[], photos:[], faq:[], icons:{}, bank:false,
    questions:{party:false,diet:true,brunch:false,message:true}
  };
  return {details:d.details, moments:d.moments, settings:{...d.settings,visual}};
}
export function enabled(s:StudioDraft['settings'],k:Block) {
  return k==='welcome'||k==='schedule'||k==='practical'?s.sections[k]:!s.visual.hidden.includes(k);
}
export function validLink(value:string){
  try { const url=new URL(value);return url.protocol==='https:' && !url.username && !url.password; }catch{return false;}
}
// Keep the original files in the draft until the couple actually saves it.
export async function prepareDraft(d:StudioDraft) {
  const v=d.settings.visual;
  const links=[v.text.giftUrl,...v.hotels.map(h=>h.url)];
  const photos=[d.details.cover,...v.stories.map(s=>s.photo),...v.photos.map(p=>p.photo)];
  if(links.some(link=>link && !validLink(link)) || photos.some(src=>src && src!=='/images/couverture.webp' && !src.startsWith('data:image/jpeg;base64,') && !validLink(src))) throw new Error('Vérifiez les liens des blocs : une adresse HTTPS est requise.');
  async function upload(photo:string){
    if(!photo.startsWith('data:image/jpeg;base64,')) return photo;
    const file=await request<{url:string}>('/api/photo','POST',{fileBase64:photo.split(',')[1]});
    return file.url;
  }
  const result=structuredClone(d);
  result.details.cover=await upload(d.details.cover);
  for (const item of [...result.settings.visual.stories,...result.settings.visual.photos]) item.photo=await upload(item.photo);
  return result;
}
