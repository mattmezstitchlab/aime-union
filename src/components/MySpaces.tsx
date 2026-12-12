import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Copy, ExternalLink, Plus, UserPlus } from 'lucide-react';
import { useSpaces } from '../contexts/SpacesContext';
import { UNIVERSES } from '../lib/universes';
import {apiSend} from '../lib/api';
import { Badge, Button, Card, Field, Input, Modal, Select, useToast } from '../components/ui';

/**
 * « Mes espaces » — page centrale : espaces possédés ou rejoints, création,
 * changement d’espace actif, invitation d’un collaborateur.
 */
export default function MySpaces({ compact = false }: { compact?: boolean }) {
  const { data, loading, activeSpace, setActiveSpace, createSpace, invite, refresh } = useSpaces();
  const { toast } = useToast();
  const [params,setParams]=useSearchParams();
  const requestedUniverse=UNIVERSES.find(u=>u.id===params.get('univers')&&u.id!=='mariage')?.id;
  const [open, setOpen] = useState(Boolean(!compact&&requestedUniverse&&params.get('creer')==='1'));
  const closeCreator=()=>{setOpen(false);if(params.has('creer')){const next=new URLSearchParams(params);next.delete('creer');setParams(next,{replace:true});}};
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ title: '', universe: requestedUniverse || 'portefeuille', organization_id: '' });
  const [inviteForm, setInviteForm] = useState({ email: '', scope: 'view' });
  const [inviteLink, setInviteLink] = useState<string | null>(null);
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
      });
      closeCreator();
      setForm({ title: '', universe: requestedUniverse || 'portefeuille', organization_id: '' });
      toast('Espace créé — vous pouvez le publier quand vous le souhaitez.');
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

  const sendInvite = async () => {
    if (!activeSpace) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inviteForm.email.trim())) {
      setError('Adresse e-mail invalide.');
      return;
    }
    setSaving(true);
    try {
      const result = await invite({
        workspace_id: activeSpace.id,
        email: inviteForm.email.trim(),
        scope: inviteForm.scope,
      });
      setInviteLink(`${window.location.origin}${result.url}`);
      toast('Invitation prête à partager.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invitation impossible.', 'error');
    } finally {
      setSaving(false);
    }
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
            {activeSpace && (
              <Button variant="outline" size="sm" onClick={() => setInviteOpen(true)} icon={<UserPlus size={13} />}>
                Inviter un collaborateur
              </Button>
            )}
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
            {activeSpace && (
              <Button variant="outline" size="sm" onClick={() => setInviteOpen(true)} icon={<UserPlus size={13} />}>
                Inviter
              </Button>
            )}
            <Button size="sm" onClick={() => setOpen(true)} icon={<Plus size={14} />}>
              Créer
            </Button>
          </div>
        </div>
      )}

      {loading && <p className="text-sm text-muted">Chargement…</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spaces.map((space) => {
          const universe = UNIVERSES.find((item) => item.id === space.universe);
          const owned=(data?.workspaces||[]).some(s=>s.id===space.id);
          const link=space.branding?.catalogLink as {version?:number;mode?:string;universe?:string}|undefined;
          const linked=link?.version===1&&link.mode==='live'&&link.universe===space.universe;
          return (
            <Card key={space.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[1.05rem] font-bold uppercase tracking-[-0.02em]">{space.title}</p>
                  <p className="mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                    {universe?.label || space.universe}
                    {space.organization_id ? ' · organisation' : ''}
                  </p>
                </div>
                <Badge tone={space.id === activeSpace?.id ? 'clay' : 'neutral'}>
                  {space.id === activeSpace?.id ? 'Actif' : space.published ? 'Publié' : 'Brouillon'}
                </Badge>
              </div>
              <p className="mt-4 flex-1 border-t border-line pt-4 text-[0.78rem] text-muted">
                {space.instruments.length} instruments · {Object.keys(space.vocabulary || {}).length} termes
              </p>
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
                {owned && <Link to={'/shop?space='+space.id} className="inline-flex items-center border border-line px-3 py-2 text-xs font-semibold uppercase">Shop</Link>}
                {(data?.workspaces || []).some((owned) => owned.id === space.id) && <Link to={'/booking?space='+space.id} className="inline-flex items-center border border-line px-3 py-2 text-xs font-semibold uppercase">Booking</Link>}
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

        {!loading && spaces.length === 0 && (
          <Card className="col-span-full px-6 py-12 text-center text-[0.88rem] text-muted">
            Aucun espace : créez le premier, choisissez son univers, puis publiez votre vitrine.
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
              placeholder="Studio Lumière"
            />
          </Field>
          <Field label="Univers">
            <Select value={form.universe} onChange={(e) => setForm({ ...form, universe: e.target.value })}>
              {UNIVERSES.map((universe) => (
                <option key={universe.id} value={universe.id}>
                  {universe.label}
                  {universe.status !== 'operational' ? ' (en préparation)' : ''}
                </option>
              ))}
            </Select>
          </Field>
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

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Inviter un collaborateur">
        <div className="space-y-4">
          {inviteLink ? (
            <>
              <p className="text-[0.9rem] leading-relaxed text-muted">
                Lien d’invitation sécurisé, révocable et limité à l’espace « {activeSpace?.title} ».
              </p>
              <code className="block break-all border border-line bg-ivory p-3 text-[0.76rem]">{inviteLink}</code>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={async () => {
                    await navigator.clipboard.writeText(inviteLink);
                    toast('Lien copié.');
                  }}
                  icon={<Copy size={14} />}
                >
                  Copier
                </Button>
                <Button variant="outline" onClick={() => setInviteLink(null)}>
                  Inviter quelqu’un d’autre
                </Button>
              </div>
            </>
          ) : (
            <>
              <Field label="E-mail du collaborateur" error={error}>
                <Input
                  type="email"
                  value={inviteForm.email}
                  onChange={(e) => {
                    setInviteForm({ ...inviteForm, email: e.target.value });
                    setError(null);
                  }}
                  placeholder="collaborateur@exemple.fr"
                />
              </Field>
              <Field label="Permission">
                <Select
                  value={inviteForm.scope}
                  onChange={(e) => setInviteForm({ ...inviteForm, scope: e.target.value })}
                >
                  <option value="view">Consulter</option>
                  <option value="contribute">Contribuer</option>
                  <option value="manage">Administrer</option>
                </Select>
              </Field>
              <Button onClick={sendInvite} loading={saving} icon={<UserPlus size={14} />}>
                Créer l’invitation
              </Button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
