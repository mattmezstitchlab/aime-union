import {useState} from 'react';
import {Link} from 'react-router-dom';

// Same-origin authenticated tool, using the existing protected route and its own providers.
// Keep mounted while switching slides; unmount on account or workspace change.
export default function EmbeddedWorkspaceTool({title,path,spaceId}:{title:string;path:string;spaceId:number}){
 const url=new URL(path,window.location.origin);
 url.searchParams.set('space',String(spaceId));
 url.searchParams.set('embed','workspace');
 const src=url.pathname+url.search+url.hash;
 const [loaded,setLoaded]=useState(false);
 return <section aria-label={title} className="relative min-w-0 bg-white">
  {!loaded&&<p role="status" className="p-5 text-sm text-muted">Chargement de l’outil…</p>}
  <iframe title={title} src={src} onLoad={()=>setLoaded(true)} className="block h-[75vh] min-h-[520px] w-full border-0" loading="eager"/>
  <div className="border-t border-line px-4 py-2 text-right"><Link to={path} className="text-xs text-muted underline">Ouvrir en pleine page</Link></div>
 </section>
}
