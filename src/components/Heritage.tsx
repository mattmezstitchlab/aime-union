import {useState} from 'react';
import {heritageArchive,heritageText} from '../lib/heritage';
import type {MemoryNode} from '../lib/memoryView';
import {Button} from './ui';
export default function Heritage({nodes}:{nodes:MemoryNode[]}){
 const [ids,setIds]=useState<number[]>([]),[notice,setNotice]=useState('');
 const selected=nodes.filter(n=>ids.includes(n.id));
 function download(format:'json'|'txt'){
  setNotice('');
  try{
   const archive=heritageArchive(nodes,ids);
   const payload=format==='json'?JSON.stringify(archive,null,2):heritageText(archive);
   const blob=new Blob([payload],{type:format==='json'?'application/json;charset=utf-8':'text/plain;charset=utf-8'});
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='union-heritage.'+format;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
   setNotice('Téléchargement demandé. Vérifiez le dossier de téléchargements de votre appareil.');
  }catch(e){setNotice(e instanceof Error?e.message:'Export impossible.')}
 }
 return <details className="space-y-3 border border-line p-4"><summary className="cursor-pointer text-lg font-bold">HÉRITAGE · Conserver et transmettre</summary><div className="mt-4 space-y-3"><p className="text-sm text-muted">Choisissez les souvenirs enregistrés à inclure dans un carnet indépendant. Aucune publication, aucun envoi à un tiers. Les fichiers téléchargés ne sont pas chiffrés : conservez-les dans un endroit sûr.</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!nodes.length} onClick={()=>setIds(nodes.map(n=>n.id))}>Tout sélectionner</Button><Button size="sm" variant="outline" disabled={!selected.length} onClick={()=>setIds([])}>Tout désélectionner</Button></div>{nodes.map(n=><label key={n.id} className="flex min-h-12 items-center gap-3 border border-line p-3"><input type="checkbox" checked={ids.includes(n.id)} onChange={e=>setIds(v=>e.target.checked?[...v,n.id]:v.filter(id=>id!==n.id))}/><span className="min-w-0 break-words"><strong className="block">{n.title}</strong><span className="text-sm text-muted">{n.date||'Sans date'}</span></span></label>)}{!nodes.length&&<p className="text-sm text-muted">Enregistrez d’abord un souvenir.</p>}<p role="status" className="text-sm">{selected.length} souvenir(s) sélectionné(s)</p><div className="flex flex-wrap gap-2"><Button disabled={!selected.length} onClick={()=>download('txt')}>Télécharger le carnet texte</Button><Button variant="outline" disabled={!selected.length} onClick={()=>download('json')}>Exporter les données JSON</Button></div>{notice&&<p role="status" className="text-sm">{notice}</p>}<p className="text-xs text-muted">Ce carnet est une copie de vos récits, pas un testament ni un mécanisme de succession. Les modifications ultérieures dans UNION ne modifient pas les fichiers exportés.</p></div></details>
}
