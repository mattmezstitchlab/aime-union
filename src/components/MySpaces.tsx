import {PROFESSIONS} from '../lib/professionRegistry';
import SpaceHero from './SpaceHero';
import {PulseWave} from './PulseScale';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { UNIVERSES } from '../lib/universes';
import { Button, Card, Field, Input, Modal, Select, useToast } from '../components/ui';

/**
 * « Mes espaces » — page centrale : espaces possédés ou rejoints, création,
 * changement d’espace actif, invitation d’un collaborateur.
 */
export default function MySpaces({ compact = false }: { compact?: boolean }) {
  const { data, loading, error:loadError, activeSpace, setActiveSpace, createSpace, refresh } = useSpaces();
  const { toast } = useToast();
  const [params,setParams]=useSearchParams();
  const requestedSpace=params.get('space');
  const requestedProfession=PROFESSIONS.find(p=>p.id===params.get('profession'));
  const requestedField=requestedProfession?.fields.find(k=>k===params.get('field'));
  const matchingSpace=requestedField?data?.workspaces.find(s=>(s.branding?.profession as {id?:string}|undefined)?.id===requestedProfession?.id):undefined;
  const appliedSpace=useRef<string|null>(null);
  useEffect(()=>{if(!requestedSpace){appliedSpace.current=null;return}if(loading||appliedSpace.current===requestedSpace)return;const found=data?.workspaces.find(s=>String(s.id)===requestedSpace);if(!found)return;appliedSpace.current=requestedSpace;setActiveSpace(found.id);},[requestedSpace,loading,data,setActiveSpace]);
  const requestedUniverse=UNIVERSES.find(u=>u.id===(params.get('univers')||(requestedProfession?.universe==='mariage'?'professionnel':requestedProfession?.universe))&&u.id!=='mariage')?.id;
  const [open, setOpen] = useState(Boolean(!compact&&requestedUniverse&&params.get('creer')==='1'));
  const closeCreator=()=>{setOpen(false);if(params.has('creer')){const next=new URLSearchParams(params);next.delete('creer');setParams(next,{replace:true});}};
  const [form, setForm] = useState({ title: '', universe: requestedUniverse || 'portefeuille', organization_id: '', profession: params.get('profession')||'' });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const spaces = [...(data?.workspaces || []), ...(data?.joinedWorkspaces || [])];

  const activeIndex=Math.max(0,spaces.findIndex(s=>s.id===activeSpace?.id));
  function chooseSpace(index:number){
    const space=spaces[index];if(!space||space.id===activeSpace?.id)return;
    if(document.querySelector('[data-workspace-dirty="true"]')&&!window.confirm('Changer d’espace sans enregistrer le brouillon de vitrine ?'))return;
    setActiveSpace(space.id);
    const next=new URLSearchParams();next.set('space',String(space.id));setParams(next,{replace:true});
  }
  const create = async () => {
    if (!form.title.trim()) {
      setError('Donnez un nom à votre espace.');
      return;
    }
    setSaving(true);
    try {
      const created=await createSpace({
        title: form.title,
        universe: form.universe,
        organization_id: form.organization_id || null,
        profession: form.profession || null,
      });
      closeCreator();
      if(created?.id){const next=new URLSearchParams();next.set('space',String(created.id));setParams(next,{replace:true});}
      setForm({ title: '', universe: requestedUniverse || 'portefeuille', organization_id: '', profession: '' });
      toast('Espace créé. Vous pouvez personnaliser votre vitrine privée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Création impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {(!activeSpace||loading||loadError)&&<div className="mx-auto max-w-[1500px] px-5 pt-24 pb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Mes espaces</h1>
        <Button size="sm" onClick={()=>setOpen(true)} icon={<Plus size={14}/>}>Créer un espace</Button>
      </div>}
      {loading && <p className="text-sm text-muted">Chargement…</p>}
      {loadError&&<Card className="mb-4 p-4"><p role="alert" className="text-sm">Impossible de charger vos espaces : {loadError}</p><Button size="sm" variant="outline" className="mt-3" onClick={refresh}>Réessayer</Button></Card>}
      {!loading&&requestedSpace&&!data?.workspaces.some(s=>String(s.id)===requestedSpace)&&<p role="status" className="mb-4 text-sm text-muted">Cet espace n’est pas disponible dans votre compte.</p>}

      {!loading&&data&&requestedField&&!matchingSpace&&<div className="mb-4 border border-line p-4"><p className="text-sm">Créez un espace {requestedProfession?.label} pour renseigner « {requestedField} ».</p><Button size="sm" onClick={()=>{setForm(v=>({...v,universe:requestedUniverse||'professionnel',profession:requestedProfession?.id||''}));setOpen(true)}}>Créer mon espace métier</Button></div>}
      {!loading&&!loadError&&activeSpace&&data&&<SpaceHero key={activeSpace.id} space={activeSpace} heroNavigation={<div className="bg-ink">{spaces.length>0&&<section aria-label="PULSE · Mes espaces" className="relative mx-auto w-full max-w-[1500px] px-5 pb-5 pt-3 text-white sm:px-8">
       <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-3"><p className="text-xs font-bold tracking-widest">PULSE · ESPACES</p><button type="button" aria-label="Créer un espace" onClick={()=>setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-white/40 hover:bg-white/10"><Plus size={16}/></button></div><div className="flex items-center gap-2"><button type="button" aria-label="Espace précédent" disabled={activeIndex===0} onClick={()=>chooseSpace(activeIndex-1)} className="min-h-11 min-w-11 disabled:opacity-30"><ChevronLeft className="mx-auto" size={18}/></button><span className="text-xs tabular-nums">{activeIndex+1} / {spaces.length}</span><button type="button" aria-label="Espace suivant" disabled={activeIndex===spaces.length-1} onClick={()=>chooseSpace(activeIndex+1)} className="min-h-11 min-w-11 disabled:opacity-30"><ChevronRight className="mx-auto" size={18}/></button></div></div>
       <div role="group" aria-label="Choisir un espace" className="flex gap-2 overflow-x-auto">{spaces.map((space,i)=><button type="button" key={space.id} aria-pressed={i===activeIndex} onClick={()=>chooseSpace(i)} className={'min-w-[112px] flex-1 rounded border p-2 text-left '+(i===activeIndex?'border-white/70 bg-white/10':'border-transparent hover:bg-white/10')}><PulseWave bars={Array.from({length:9},(_,j)=>({h:i===activeIndex?20+j%3*12:8+j%3*8,color:['#a5b4fc','#93c5fd','#f9a8d4','#86efac','#fbbf24','#d8b4fe'][i%6]}))}/><span className="block break-words text-xs font-bold">{space.title}</span><span className="block text-xs text-white/70">{UNIVERSES.find(u=>u.id===space.universe)?.label||space.universe}</span></button>)}</div>
      </section>}</div>} data={data} owned={data.workspaces.some(s=>s.id===activeSpace.id)} refresh={refresh} requestedField={matchingSpace?.id===activeSpace.id?requestedField:undefined}/>}
      {!loading&&!loadError&&data&&!spaces.length&&<Card className="p-8 text-center text-sm text-muted">Créez votre premier espace pour accéder à son atelier.</Card>}

      <Modal open={open} onClose={closeCreator} title="Créer un espace">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de l’espace" error={error} className="sm:col-span-2">
            <Input
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setError(null);
              }}
              placeholder="Nom de votre espace"
            />
          </Field>
          <Field label="Univers">
            <Select value={form.universe} onChange={(e) => setForm({ ...form, universe: e.target.value, profession:'' })}>
              {UNIVERSES.map((universe) => (
                <option key={universe.id} value={universe.id}>
                  {universe.label}
                  {universe.status !== 'operational' ? ' (en préparation)' : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Métier (facultatif)"><Select value={form.profession} onChange={e=>setForm({...form,profession:e.target.value})}><option value="">Aucun métier</option>{PROFESSIONS.filter(p=>(p.universe==="mariage"?"professionnel":p.universe)===form.universe).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</Select></Field>
          <Field label="Organisation">
            <Select
              value={form.organization_id}
              onChange={(e) => setForm({ ...form, organization_id: e.target.value })}
            >
              <option value="">Personne seule</option>
              {(data?.organizations || []).map((organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={closeCreator}>
            Annuler
          </Button>
          <Button onClick={create} loading={saving}>
            Créer l’espace
          </Button>
        </div>
      </Modal>

    </div>
  );
}
