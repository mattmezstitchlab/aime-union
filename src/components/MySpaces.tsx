import {PROFESSIONS} from '../lib/professionRegistry';
import ProfessionDetails from './ProfessionDetails';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExternalLink, Plus } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { UNIVERSES } from '../lib/universes';
import {apiSend} from '../lib/api';
import { Badge, Button, Card, Field, Input, Modal, Select, useToast } from '../components/ui';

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

  const create = async () => {
    if (!form.title.trim()) {
      setError('Donnez un nom à votre espace.');
      return;
    }
    setSaving(true);
    try {
      await createSpace({
        title: form.title,
        universe: form.universe,
        organization_id: form.organization_id || null,
        profession: form.profession || null,
      });
      closeCreator();
      setForm({ title: '', universe: requestedUniverse || 'portefeuille', organization_id: '', profession: '' });
      toast('Espace créé. Vous pouvez personnaliser votre vitrine privée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Création impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const [catalogBusy,setCatalogBusy]=useState<number|null>(null);
  const changeCatalog=async(id:number,operation:'link'|'unlink'|'reset')=>{
    if(catalogBusy!==null)return;
    if(operation==='reset'&&!window.confirm('Retirer les personnalisations de vocabulaire de cet espace et hériter de tous les termes du catalogue ?'))return;
    setCatalogBusy(id);
    try{await apiSend('/api/universe','POST',{action:'catalog-link',workspace_id:id,operation,confirmed:operation==='reset'});await refresh();toast('Configuration du vocabulaire enregistrée.');}
    catch(e){toast(e instanceof Error?e.message:'Modification impossible.','error');}
    finally{setCatalogBusy(null);}
  };

  return (
    <div>
      {!compact && (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
          <div>
            <p className="index-tag mb-3">[{String(spaces.length).padStart(2, '0')}]</p>
            <h2 className="text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
              Mes espaces
            </h2>
            <p className="mt-3 max-w-xl text-[0.9rem] leading-relaxed text-muted">
              Une seule identité, plusieurs espaces. L’espace actif détermine les instruments visibles
              et les univers disponibles.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="self-center text-xs text-muted">Invitations d’espace en validation</span>
            <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
              Créer un espace
            </Button>
          </div>
        </div>
      )}

      {compact && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[1.6rem] font-extrabold uppercase leading-[0.95] tracking-[-0.04em]">Mes espaces</h2>
          <div className="flex flex-wrap gap-2">
            <span className="self-center text-xs text-muted">Invitations d’espace en validation</span>
            <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
              Créer
            </Button>
          </div>
        </div>
      )}

      {loading && <p className="text-sm text-muted">Chargement…</p>}
      {loadError&&<Card className="mb-4 p-4"><p role="alert" className="text-sm">Impossible de charger vos espaces : {loadError}</p><Button size="sm" variant="outline" className="mt-3" onClick={refresh}>Réessayer</Button></Card>}
      {!loading&&requestedSpace&&!data?.workspaces.some(s=>String(s.id)===requestedSpace)&&<p role="status" className="mb-4 text-sm text-muted">Cet espace n’est pas disponible dans votre compte.</p>}

      {!loading&&data&&requestedField&&!matchingSpace&&<div className="mb-4 border border-line p-4"><p className="text-sm">Créez un espace {requestedProfession?.label} pour renseigner « {requestedField} ».</p><Button size="sm" onClick={()=>{setForm(v=>({...v,universe:requestedUniverse||'professionnel',profession:requestedProfession?.id||''}));setOpen(true)}}>Créer mon espace métier</Button></div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spaces.map((space) => {
          const universe = UNIVERSES.find((item) => item.id === space.universe);
          const owned=(data?.workspaces||[]).some(s=>s.id===space.id);
          const link=space.branding?.catalogLink as {version?:number;mode?:string;universe?:string}|undefined;
          const linked=link?.version===1&&link.mode==='live'&&link.universe===space.universe;
          return (
            <Card key={space.id} className="flex flex-col overflow-hidden p-5">
              {universe?.cover&&<div className="-mx-5 -mt-5 mb-4 aspect-[3/1] overflow-hidden bg-sand"><img src={universe.cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover grayscale transition-transform duration-300 hover:scale-[1.03]"/></div>}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[1.05rem] font-bold uppercase tracking-[-0.02em]">{space.title}</p>
                  <p className="mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                    {universe?.label || space.universe}
                    {space.organization_id ? ' · organisation' : ''}
                  </p>
                </div>
                <Badge tone={space.id === activeSpace?.id ? 'clay' : 'neutral'}>
                  {space.id === activeSpace?.id ? 'Actif' : space.published ? 'Publication à vérifier' : 'Privé'}
                </Badge>
              </div>
              <p className="mt-4 flex-1 border-t border-line pt-4 text-[0.78rem] text-muted">
                {space.instruments.length} instruments · {Object.keys(space.vocabulary || {}).length} termes
              </p>
              {owned&&<ProfessionDetails key={space.id} space={space} refresh={refresh} requestedField={matchingSpace?.id===space.id?requestedField:undefined}/>}
              {owned&&universe&&<div className="mt-3 border-t border-line pt-3 space-y-2"><p className="text-xs font-semibold">Vocabulaire · {linked?'Lié au catalogue':'Personnalisé'}</p><p className="text-xs text-muted">{linked?'Les termes locaux restent prioritaires.':'Lier les nouveaux termes sans effacer les réglages existants.'}</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={catalogBusy!==null} onClick={()=>changeCatalog(space.id,linked?'unlink':'link')}>{linked?'Figer les termes':'Lier au catalogue'}</Button>{linked&&<Button size="sm" variant="outline" disabled={catalogBusy!==null} onClick={()=>changeCatalog(space.id,'reset')}>Hériter de tous les termes</Button>}</div></div>}
              <div className="mt-4 flex flex-wrap gap-2">
                {space.id !== activeSpace?.id && (
                  <Button size="sm" variant="outline" onClick={() => setActiveSpace(space.id)}>
                    Activer
                  </Button>
                )}
                <Link to="/pro" onClick={() => setActiveSpace(space.id)}>
                  <Button size="sm" variant="outline">
                    Ouvrir
                  </Button>
                </Link>
                {owned && <Link onClick={()=>setActiveSpace(space.id)} to={'/shop?space='+space.id} className="inline-flex items-center border border-line px-3 py-2 text-xs font-semibold uppercase">Shop</Link>}
                {(data?.workspaces || []).some((owned) => owned.id === space.id) && <Link onClick={()=>setActiveSpace(space.id)} to={'/booking?space='+space.id} className="inline-flex items-center border border-line px-3 py-2 text-xs font-semibold uppercase">Booking</Link>}
                {(data?.workspaces || []).some((owned) => owned.id === space.id) && (
                  <Link to={`/apercu/${space.slug}`} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" icon={<ExternalLink size={13} />}>
                      Aperçu privé
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          );
        })}

        {!loading && !loadError && data && spaces.length === 0 && (
          <Card className="col-span-full px-6 py-12 text-center text-[0.88rem] text-muted">
            Aucun espace : créez le premier, choisissez son univers, puis personnalisez votre vitrine.
          </Card>
        )}
      </div>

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
