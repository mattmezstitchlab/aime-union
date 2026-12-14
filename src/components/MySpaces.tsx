import {PROFESSIONS} from '../lib/professionRegistry';
import SpaceHero from './SpaceHero';
import {WorkspaceDeviceCanvas} from './UniverseDevicePreview';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Monitor, Smartphone, MonitorSmartphone } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { UNIVERSES } from '../lib/universes';
import { Button, Card, Field, Input, Modal, Select, useToast } from '../components/ui';

/**
 * « Mes espaces » — page centrale : espaces possédés ou rejoints, création,
 * changement d’espace actif, invitation d’un collaborateur.
 */
export default function MySpaces({ compact = false }: { compact?: boolean }) {
  const { data, loading, error:loadError, activeSpace, createSpace, refresh } = useSpaces();
  const { toast } = useToast();
  const [params,setParams]=useSearchParams();
  const requestedSpace=params.get('space');
  const requestedProfession=PROFESSIONS.find(p=>p.id===params.get('profession'));
  const requestedField=requestedProfession?.fields.find(k=>k===params.get('field'));
  const matchingSpace=requestedField?data?.workspaces.find(s=>(s.branding?.profession as {id?:string}|undefined)?.id===requestedProfession?.id):undefined;
  const requestedUniverse=UNIVERSES.find(u=>u.id===(params.get('univers')||(requestedProfession?.universe==='mariage'?'professionnel':requestedProfession?.universe))&&u.id!=='mariage')?.id;
  const [open, setOpen] = useState(Boolean(!compact&&params.get('creer')==='1'));
  const closeCreator=()=>{setOpen(false);if(params.has('creer')){const next=new URLSearchParams(params);next.delete('creer');setParams(next,{replace:true});}};
  const [form, setForm] = useState({ title: '', universe: requestedUniverse || 'portefeuille', organization_id: '', profession: params.get('profession')||'' });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview,setPreview]=useState<'both'|'desktop'|'mobile'>('both');
  const universeLabel=UNIVERSES.find(u=>u.id===form.universe)?.label||'Espace';
  const professionLabel=PROFESSIONS.find(p=>p.id===form.profession)?.label;
  const organizationLabel=data?.organizations.find(o=>String(o.id)===form.organization_id)?.name;
  const cover=(mobile:boolean)=><div className={'flex min-w-0 flex-col justify-center break-words bg-[#f5f3ef] text-black '+(mobile?'min-h-[270px] px-4 py-8':'min-h-[240px] px-8 py-12')}><p className="text-[10px] font-semibold uppercase tracking-widest">{universeLabel}</p><h3 className={(mobile?'text-xl':'text-3xl')+' mt-3 font-bold leading-tight'}>{form.title.trim()||'Nom de votre espace'}</h3>{professionLabel&&<p className="mt-2 text-sm">{professionLabel}</p>}{organizationLabel&&<p className="mt-2 text-xs">{organizationLabel}</p>}<p className="mt-6 text-[11px] text-neutral-600">Brouillon privé · aperçu de couverture</p></div>;

  const spaces = [...(data?.workspaces || []), ...(data?.joinedWorkspaces || [])];

  useEffect(()=>{if(!compact&&params.get('creer')==='1'){setForm(v=>({...v,universe:requestedUniverse||'portefeuille',profession:requestedProfession?.id||''}));setOpen(true)}},[compact,params,requestedUniverse,requestedProfession?.id]);
  const create = async () => {
    if(saving)return;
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
    <div className="union-spaces-page">
      {(!activeSpace&&!loading&&!loadError)&&<div className="mx-auto max-w-[1500px] px-5 pt-24 pb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Mes espaces</h1>
        <Button size="sm" onClick={()=>setOpen(true)} icon={<Plus size={14}/>}>Créer un espace</Button>
      </div>}
      {loading && <p className="text-sm text-muted">Chargement…</p>}
      {loadError&&<Card className="mb-4 p-4"><p role="alert" className="text-sm">Impossible de charger vos espaces : {loadError}</p><Button size="sm" variant="outline" className="mt-3" onClick={refresh}>Réessayer</Button></Card>}
      {!loading&&requestedSpace&&!spaces.some(s=>String(s.id)===requestedSpace)&&<p role="status" className="mb-4 text-sm text-muted">Cet espace n’est pas disponible dans votre compte.</p>}

      {!loading&&data&&requestedField&&!matchingSpace&&<div className="mb-4 border border-line p-4"><p className="text-sm">Créez un espace {requestedProfession?.label} pour renseigner « {requestedField} ».</p><Button size="sm" onClick={()=>{setForm(v=>({...v,universe:requestedUniverse||'professionnel',profession:requestedProfession?.id||''}));setOpen(true)}}>Créer mon espace métier</Button></div>}
      {!loading&&!loadError&&activeSpace&&data&&<SpaceHero key={activeSpace.id} space={activeSpace} data={data} owned={data.workspaces.some(s=>s.id===activeSpace.id)} refresh={refresh} requestedField={matchingSpace?.id===activeSpace.id?requestedField:undefined}/>}
      {!loading&&!loadError&&data&&!spaces.length&&<Card className="p-8 text-center text-sm text-muted">Créez votre premier espace pour accéder à son atelier.</Card>}

      <Modal open={open} onClose={()=>{if(!saving)closeCreator()}} title="Créer un espace" width="max-w-5xl">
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
        <section className="mt-6 space-y-3" aria-label="Aperçu de création"><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">Votre couverture en direct</p><div role="group" aria-label="Format de l’aperçu" className="flex flex-wrap gap-1">{([{id:"both",label:"Les deux",Icon:MonitorSmartphone},{id:"desktop",label:"Ordinateur",Icon:Monitor},{id:"mobile",label:"Mobile",Icon:Smartphone}] as const).map(({id,label,Icon})=><button type="button" key={id} aria-pressed={preview===id} className={"inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs "+(preview===id?"bg-ink text-white":"bg-sand text-ink")} onClick={()=>setPreview(id)}><Icon size={16}/>{label}</button>)}</div></div>{preview==="both"?<WorkspaceDeviceCanvas desktop={cover(false)} mobile={cover(true)}/>:<div className={preview==="mobile"?"mx-auto max-w-[390px] overflow-hidden rounded-[24px] border-[6px] border-neutral-800":"overflow-hidden rounded-xl border-[6px] border-neutral-800"}>{cover(preview==="mobile")}</div>}<p className="text-xs text-muted">Aperçu indicatif de la couverture, pas une publication. Aucun exemple n’est enregistré ; la vitrine complète se personnalise après création.</p></section>
        <div className="mt-6 flex justify-end gap-2">
          <Button disabled={saving} variant="ghost" onClick={closeCreator}>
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
