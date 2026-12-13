import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Monitor,Smartphone,ArrowDown,ArrowUp} from 'lucide-react';

const SIZES={desktop:{width:1280,height:800},mobile:{width:390,height:844}} as const;
type Device='desktop'|'mobile';
type Mode='desktop'|'mobile'|'mobile-full';

// Only paths generated from the existing public example registry are accepted.
// The actual examples are rendered inside their own responsive viewport, not recreated.
const allowedPath=(path:string)=>/^\/univers\/[a-z]+\/exemple$/.test(path)||/^\/metiers\/[a-z]+(?:-[a-z]+)*\/exemple$/.test(path);

function DeviceViewport({device,path,title,full=false}:{device:Device;path:string;title:string;full?:boolean}){
 const host=useRef<HTMLDivElement>(null);
 const iframe=useRef<HTMLIFrameElement>(null);
 const observer=useRef<ResizeObserver|null>(null);
 const mutations=useRef<MutationObserver|null>(null);
 const [available,setAvailable]=useState(0);
 const [height,setHeight]=useState<number>(SIZES[device].height);
 const [failed,setFailed]=useState(false);
 const {width,height:baseHeight}=SIZES[device];
 const scale=Math.min(1,available/width);
 const mode:Mode=full?'mobile-full':device;
 useEffect(()=>{
  if(!host.current)return;
  const el=host.current;
  const measure=()=>setAvailable(el.clientWidth);
  measure();const ro=new ResizeObserver(measure);ro.observe(el);
  return()=>ro.disconnect();
 },[]);
 useEffect(()=>()=>{observer.current?.disconnect();mutations.current?.disconnect();},[]);
 function loaded(){
  observer.current?.disconnect();mutations.current?.disconnect();
  setFailed(false);
  if(!full)return;
  try{
   const doc=iframe.current?.contentDocument;
   const root=doc?.getElementById('root');
   if(!root){setFailed(true);return;}
   // React may render the example after the iframe load event.
   let content:Element|null=null;
   const measure=()=>{if(content)setHeight(Math.max(baseHeight,Math.ceil(content.getBoundingClientRect().height)));};
   const ro=new ResizeObserver(measure);observer.current=ro;
   const connect=()=>{
    const found=root.querySelector('[data-union-embedded-example]');
    if(!found||found===content)return;
    ro.disconnect();content=found;ro.observe(found);measure();mutations.current?.disconnect();
   };
   const mo=new MutationObserver(connect);mutations.current=mo;mo.observe(root,{childList:true,subtree:true});connect();
  }catch{setFailed(true);}
 }
 return <div ref={host} className="union-device-viewport" style={{height:available>0?height*scale:undefined,aspectRatio:available>0?undefined:width+'/'+baseHeight}}>
  {available>0&&<iframe ref={iframe} title={title+' — '+(device==='desktop'?'ordinateur':'mobile')} src={path+'?embed='+mode} loading="lazy"
    onLoad={loaded} referrerPolicy="same-origin" style={{width,height,transform:'scale('+scale+')'}}/>}
  {failed&&<p className="union-device-notice" role="status">Le mode déroulé n’est pas disponible. Vous pouvez faire défiler l’aperçu.</p>}
 </div>;
}
export default function UniverseDevicePreview({examplePath,title}:{examplePath:string;title:string}){
 const [full,setFull]=useState(false);
 if(!allowedPath(examplePath))return null;
 return <div className="union-device-showcase">
  <div className="union-device-stage">
   <figure className="union-device-desktop">
    <figcaption className="union-device-label"><Monitor size={15}/> Ordinateur</figcaption>
    <div className="union-monitor">
     <div className="union-monitor-camera"/>
     <div className="union-monitor-screen"><DeviceViewport device="desktop" path={examplePath} title={title}/></div>
     <div className="union-monitor-chin"><span/></div>
    </div>
    <div className="union-monitor-neck"/><div className="union-monitor-foot"/>
    <p className="union-device-caption">Structure de votre future vitrine.</p>
   </figure>
   <figure className="union-device-mobile">
    <figcaption className="union-device-label"><Smartphone size={15}/> Mobile</figcaption>
    <div className="union-phone">
     <div className="union-phone-camera"/>
     <DeviceViewport device="mobile" path={examplePath} title={title}/>
    </div>
    <p className="union-device-caption">Même site, format mobile.</p>
   </figure>
  </div>
  <div className="union-device-bottom"><p>Modèle de création · renseignez vos propres informations dans votre espace.</p>
    <button type="button" aria-expanded={full} aria-controls="union-mobile-full" onClick={()=>setFull(v=>!v)}>{full?'Replier la page mobile':'Voir la page mobile en entier'} {full?<ArrowUp size={14}/>:<ArrowDown size={14}/>}</button>
  </div>
  {full&&<div id="union-mobile-full" className="union-mobile-full"><p className="union-device-label">Version mobile · page entière</p><div className="union-mobile-sheet"><DeviceViewport device="mobile" path={examplePath} title={title} full/></div></div>}
 </div>;
}

/** Same visual device shells as the public model; native private editor content. */
export function WorkspaceDeviceCanvas({desktop,mobile}:{desktop:ReactNode;mobile:ReactNode}){
 return <div className="union-device-showcase"><div className="union-device-stage">
 <figure className="union-device-desktop"><figcaption className="union-device-label"><Monitor size={15}/> Ordinateur · édition</figcaption><div className="union-monitor"><div className="union-monitor-camera"/><div className="union-monitor-screen"><div className="max-h-[650px] overflow-auto bg-white text-black">{desktop}</div></div><div className="union-monitor-chin"><span/></div></div><div className="union-monitor-neck"/><div className="union-monitor-foot"/></figure>
 <figure className="union-device-mobile"><figcaption className="union-device-label"><Smartphone size={15}/> Mobile · édition</figcaption><div className="union-phone"><div className="union-phone-camera"/><div className="max-h-[650px] overflow-auto bg-white text-black">{mobile}</div></div></figure>
 </div><p className="mt-4 text-center text-xs text-muted">Sélectionnez une section sur l’un des écrans. Les deux utilisent le même brouillon.</p></div>
}
