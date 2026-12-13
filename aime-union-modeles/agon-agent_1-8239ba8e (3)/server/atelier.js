import { randomBytes, scryptSync } from 'node:crypto';

const blocks=['hero','welcome','schedule','practical','rsvp','gifts','gallery','faq'];
const captions=['kicker','dateText','city','storyLabel','storyTitle','dayLabel','dayTitle','dayIntro','practicalTitle','dressTitle','rsvpTitle','rsvpIntro','deadline','thanksTitle','thanks','giftTitle','giftNote','giftLabel','holder','iban','galleryTitle','faqTitle'];
const str=(value,n=160)=>typeof value==='string'?value.trim().slice(0,n):'';
const url=value=>{
  if(!value) return '';
  try {
    const u=new URL(str(value,2048));
    if(u.protocol==='https:' && !u.username && !u.password) return u.href;
  } catch { return ''; }
  return '';
};
const color=v=>/^#[a-f0-9]{6}$/i.test(v);
const list=(v,n=30)=>Array.isArray(v)?v.slice(0,n).filter(x=>x && typeof x==='object'):[];

// The editor is optional. Legacy Cadence invitations have no visual configuration.
export function withDesign(settings, input, previous) {
  const v=input.visual;
  if(!v)return settings;
  if(!['modern','minimal','country','boho','classic'].includes(v.theme) || !['outfit','playfair','cormorant','fraunces'].includes(v.font) || !color(v.primary) || !color(v.accent)) return null;
  if(!Array.isArray(v.order)||!Array.isArray(v.hidden)||!v.questions||!v.text)return null;
  const text=Object.fromEntries(captions.filter(k=>v.text[k]).map(k=>[k,str(v.text[k],['giftNote','dayIntro','thanks','rsvpIntro'].includes(k)?1200:160)]));
  if(v.text.giftUrl)text.giftUrl=url(v.text.giftUrl);
  const design={
    theme:v.theme,font:v.font,primary:v.primary,accent:v.accent,
    slug:str(v.slug,64).toLowerCase().replace(/[^a-z0-9-]/g,'').replace(/^-+|-+$/g,''),
    order:[...new Set([...v.order.filter(k=>blocks.includes(k)),...blocks])],
    hidden:blocks.filter(k=>v.hidden.includes(k)), countdown:!!v.countdown,text,
    questions:Object.fromEntries(['party','diet','brunch','message'].map(k=>[k,!!v.questions[k]])),
    icons:Object.fromEntries(Object.entries(v.icons||{}).filter(([id,s])=>/^[a-zA-Z0-9-]{1,60}$/.test(id) && ['landmark','flower','wine','utensils','music','coffee','party','camera'].includes(s)).slice(0,200)),
    stories:list(v.stories).map(x=>({when:str(x.when,80),title:str(x.title),text:str(x.text,1200),photo:url(x.photo)})),
    hotels:list(v.hotels).map(x=>({name:str(x.name),detail:str(x.detail,1200),url:url(x.url)})),
    photos:list(v.photos,40).map(x=>({photo:url(x.photo),caption:str(x.caption)})),
    faq:list(v.faq).map(x=>({question:str(x.question),answer:str(x.answer,1200)})),bank:!!v.bank
  };
  const output={...settings,visual:design,project:str(input.project,100),protected:!!input.protected};
  if(output.protected){
    if(input.password){
      if(typeof input.password!=='string'||input.password.length<6||input.password.length>128)return null;
      const salt=randomBytes(16).toString('hex');
      output.passwordLock={salt,digest:scryptSync(input.password,salt,32).toString('hex')};
    }else if(previous?.passwordLock)output.passwordLock=previous.passwordLock;
    else return null;
  }
  return output;
}
