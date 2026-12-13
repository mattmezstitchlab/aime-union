import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {apiSend} from '../lib/api';
import {Button,Card} from './ui';
import UniversalSite,{type UniversalBlock} from './UniversalSite';
type Snapshot={version:1;sourceRevision:number;site:{slug:string;title:string;universe:string;accent:string;blocks:UniversalBlock[]}};
export default function PublishPilot({workspace,slug,dirty}:{workspace:number;slug:string;dirty:boolean}){
 const [indexed,setIndexed]=useState(false);const [enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[snapshot,setSnapshot]=useState<Snapshot|null>(null),[published,setPublished]=useState<boolean|null>(null),[message,setMessage]=useState('');
 const send=<T,>(operation:string,extra:Record<string,unknown>={})=>apiSend<T>('/api/universe','POST',{action:'site-publish-pilot',workspace_id:workspace,operation,...extra});
 useEffect(()=>{let active=true;apiSend<{enabled:boolean;published?:boolean;indexed?:boolean}>('/api/universe','POST',{action:'site-publish-pilot',workspace_id:workspace,operation:'status'}).then(r=>{if(active){setEnabled(r.enabled===true);setPublished(r.published===true);setIndexed(r.indexed===true)}}).catch(()=>{if(active)setMessage('Éligibilité non vérifiable.')});return()=>{active=false}},[workspace]);
 async function run(operation:'preview'|'publish'|'withdraw'|'index'|'unindex'){if(busy)return;setBusy(true);setMessage('');try{
 if(operation==='preview'){setSnapshot(null);const r=await send<{snapshot:Snapshot;published:boolean}>(operation);setSnapshot(r.snapshot);setPublished(r.published)}
 else{const r=await send<{published:boolean;indexed?:boolean}>(operation,{confirmed:true,...(operation==='publish'?{snapshot}:{})});setPublished(r.published);setIndexed(r.indexed===true);setSnapshot(null);setMessage(operation==='index'?'Vitrine référencée dans ATLAS.':operation==='unindex'?'Vitrine retirée du registre.':r.published?'Version publiée. Vérifiez son accès dans un navigateur externe.':'Publication retirée.')}
 }catch(e){setSnapshot(null);setMessage(e instanceof Error?e.message:'Commande impossible.')}finally{setBusy(false)}}
 return <Card className="mb-5 space-y-3 p-5"><p className="index-tag">UNION PUBLISH · Vitrine pilote</p><p className="font-bold">{enabled?'Publication volontaire par version':'Publication pilote non activée'}</p><p className="text-sm text-muted">Le brouillon et l’historique restent privés. Seuls les blocs vérifiés sont publiables. Aucun agenda personnel, document privé ou profil de compte n’est ajouté automatiquement.</p>
 {enabled&&<div className="flex flex-wrap gap-2"><Button disabled={dirty||busy} variant="outline" onClick={()=>void run('preview')}>Contrôler la version publique</Button><Button disabled={busy} variant="outline" onClick={()=>{if(window.confirm('Retirer la vitrine publique ?'))void run('withdraw')}}>Retirer la publication</Button>{published&&<Button size="sm" variant="outline" disabled={busy} onClick={()=>{if(indexed||window.confirm('Référencer les informations déjà publiques de cette vitrine dans ATLAS ?'))void run(indexed?'unindex':'index')}}>{indexed?'Retirer du registre ATLAS':'Référencer dans ATLAS'}</Button>}{published&&<Link className="text-sm underline self-center" to={'/u/'+slug}>Ouvrir la vitrine</Link>}</div>}
 {dirty&&<p className="text-xs text-muted">Enregistrez le brouillon avant le contrôle.</p>}
 {snapshot&&!dirty&&<div className="space-y-3 border border-line p-3"><p className="font-bold">Version {snapshot.sourceRevision} à vérifier</p><div className="max-h-[65vh] overflow-auto border border-line"><UniversalSite title={snapshot.site.title} blocks={snapshot.site.blocks} branding={{accent:snapshot.site.accent}}/></div><Button disabled={busy} onClick={()=>{if(window.confirm('Confirmez-vous que les textes et images de cet aperçu peuvent être rendus publics ?'))void run('publish')}}>Publier cette version</Button></div>}
 {message&&<p role="status" className="text-sm">{message}</p>}</Card>
}
