import {professionBlocks} from '../../../api/_profession-config.js';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Eye, Palette, Pencil, Save, X } from 'lucide-react';
import { usePro } from '../../contexts/ProContext';
import { useSpaces } from '../../contexts/SpacesContext';
import SpaceEditor, { type SpaceBlock } from '../../components/SpaceEditor';
import UniversalSite from '../../components/UniversalSite';
import { Badge, Button, Card, Field, Input, useToast } from '../../components/ui';
import {apiSend} from '../../lib/api';
import PublishPilot from '../../components/PublishPilot';
import EditorToolbar,{useDraftGuard} from '../../components/EditorToolbar';
import {WORKSPACE_COMMAND,NORTH_OPEN,WORKSPACE_PANEL_STATE} from '../../lib/capsuleEvents';
import {draftState} from '../../lib/editorState';
import {WorkspaceDeviceCanvas} from '../../components/UniverseDevicePreview';
import EditorWorkspace from '../../components/EditorWorkspace';
import WorkspacePanel from '../../components/WorkspacePanel';
import BlockStructure from '../../components/BlockStructure';
import {initialWorkspaceBlocks} from '../../../api/_universes.js';

export default function ProMiniSite({workspaceMode=false,workspaceTools,heroNavigation}:{workspaceMode?:boolean;workspaceTools?:ReactNode;heroNavigation?:ReactNode}) {
  const { data, saveProfile } = usePro();
  const { data: spacesData, activeSpace, setActiveSpace, savePublication, updateSpace, refresh } = useSpaces();
  const { toast } = useToast();
  const [blocks, setBlocks] = useState<SpaceBlock[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadedSpace, setLoadedSpace] = useState<number | null>(null);
  const [previewSpaceId, setPreviewSpaceId] = useState<number | null>(null);
  const [visualEdit, setVisualEdit] = useState(false);
  const [heroEdit,setHeroEdit]=useState(false);
  useEffect(()=>{if(!workspaceMode)return;const handle=(event:Event)=>{if((event as CustomEvent).detail==='edit'){setHeroEdit(true);}else if(['me','ai','create'].includes((event as CustomEvent).detail))setHeroEdit(false);};window.addEventListener(WORKSPACE_COMMAND,handle);return()=>window.removeEventListener(WORKSPACE_COMMAND,handle)},[workspaceMode]);
  useEffect(()=>{if(!workspaceMode)return;const close=()=>setHeroEdit(false);window.addEventListener(NORTH_OPEN,close);return()=>window.removeEventListener(NORTH_OPEN,close)},[workspaceMode]);
  useEffect(()=>{if(!workspaceMode||!heroEdit)return;window.dispatchEvent(new CustomEvent(WORKSPACE_PANEL_STATE,{detail:'create'}));return()=>{window.dispatchEvent(new CustomEvent(WORKSPACE_PANEL_STATE,{detail:null}))}},[workspaceMode,heroEdit]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [savedBlocks, setSavedBlocks] = useState('');
  const [revision,setRevision]=useState(0);
  const [history,setHistory]=useState<{revision:number;saved_at:string;blocks:SpaceBlock[]}[]>([]);
  const dirty = loadedSpace !== null && JSON.stringify(blocks) !== savedBlocks;
  useDraftGuard(dirty);
  const previewOpen = Boolean(activeSpace && previewSpaceId === activeSpace.id && loadedSpace === activeSpace.id);

  useEffect(() => {
    if (!previewOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewSpaceId(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [previewOpen]);

  const spaces = useMemo(
    () => [...(spacesData?.workspaces || []), ...(spacesData?.joinedWorkspaces || [])],
    [spacesData],
  );

  const vitrine = useMemo(
    () =>
      (spacesData?.publications || []).find(
        (publication) => publication.workspace_id === activeSpace?.id && publication.kind === 'site',
      ),
    [spacesData, activeSpace],
  );

  useEffect(() => {
    if (!activeSpace || loadedSpace === activeSpace.id) return;
    const content = (vitrine?.content || {}) as { blocks?: SpaceBlock[];draft_history?:{revision:number;previous:{revision:number;saved_at:string;blocks:SpaceBlock[]}[]} };
    setRevision(content.draft_history?.revision||0);setHistory(content.draft_history?.previous||[]);
    const initial: SpaceBlock[] = content.blocks && content.blocks.length ? content.blocks : professionBlocks(initialWorkspaceBlocks(activeSpace.universe,activeSpace.title),activeSpace.branding,activeSpace.universe) as SpaceBlock[];
    setBlocks(initial);
    setSavedBlocks(JSON.stringify(initial));
    setSelectedIndex(0);
    setLoadedSpace(activeSpace.id);
  }, [activeSpace, vitrine, loadedSpace]);

  const profile = data?.profile;
  const owned = Boolean(activeSpace && spacesData?.workspaces.some(s=>s.id===activeSpace.id));
  const causalContext = owned && activeSpace ? {workspaceTitle:activeSpace.title,audience:'owner' as const,identity:spacesData?.identity} : undefined;

  const saveVitrine = async () => {
    if (!owned || !activeSpace || loadedSpace !== activeSpace.id || saving) return;
    setSaving(true);
    try {
      if(vitrine?.id && vitrine.visibility==='private' && owned && !activeSpace.published){
        const result=await apiSend<{content:{blocks:SpaceBlock[];draft_history:{revision:number;previous:typeof history}}}>('/api/universe','POST',{action:'site-draft-history',operation:'save',workspace_id:activeSpace.id,id:vitrine.id,expected_revision:revision,blocks});
        setRevision(result.content.draft_history.revision);setHistory(result.content.draft_history.previous);await refresh();
      }else await savePublication({
        id: vitrine?.id,
        workspace_id: activeSpace.id,
        title: activeSpace.title,
        kind: 'site',
        content: { blocks },
        visibility: 'private',
      });
      if (activeSpace.published) await updateSpace(activeSpace.id, { published: false });
      setSavedBlocks(JSON.stringify(blocks));
      toast('Brouillon privé enregistré.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const restore=async(target:number)=>{
    if(!owned||!activeSpace||activeSpace.published||!vitrine?.id||saving)return;
    if(!window.confirm('Restaurer cette version comme nouveau brouillon ? Les références LIVE seront relues avec leurs valeurs actuelles.'))return;
    setSaving(true);
    try{
      const result=await apiSend<{content:{blocks:SpaceBlock[];draft_history:{revision:number;previous:typeof history}}}>('/api/universe','POST',{action:'site-draft-history',operation:'restore',workspace_id:activeSpace.id,id:vitrine.id,expected_revision:revision,restore_revision:target});
      setBlocks(result.content.blocks);setSavedBlocks(JSON.stringify(result.content.blocks));setRevision(result.content.draft_history.revision);setHistory(result.content.draft_history.previous);setSelectedIndex(0);await refresh();toast('Version restaurée dans un nouveau brouillon.');
    }catch(e){toast(e instanceof Error?e.message:'Restauration impossible.','error');}finally{setSaving(false);}
  };
  if(workspaceMode){
    const canvas=activeSpace&&loadedSpace===activeSpace.id? <UniversalSite privateMedia causalContext={causalContext} editing={owned&&!saving?{placement:'below',selected:heroEdit?selectedIndex:null,onSelect:i=>{setSelectedIndex(i);setHeroEdit(true);window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'close-me'}));}}:undefined} title={activeSpace.title} branding={{accent:typeof activeSpace.branding?.accent==='string'?activeSpace.branding.accent:undefined,font:typeof activeSpace.branding?.font==='string'?activeSpace.branding.font:undefined}} vocabulary={activeSpace.vocabulary} blocks={blocks} identity={spacesData?.identity?{display_name:spacesData.identity.display_name,headline:spacesData.identity.headline??undefined,bio:spacesData.identity.bio??undefined,city:spacesData.identity.city??undefined}:null}/>:null;
    const heroIndex=blocks.findIndex(b=>b.type==='hero');
    return <section data-workspace-dirty={dirty?"true":"false"} className="min-w-0" aria-label="Vitrine éditable">
      {activeSpace&&loadedSpace===activeSpace.id&&heroIndex>=0&&<div className="relative union-workspace-live-hero" data-workspace-live-hero>
        <UniversalSite heroOnly fullHero privateMedia causalContext={causalContext} editing={owned&&!saving?{placement:'below',selected:heroEdit?selectedIndex:null,onSelect:i=>{setSelectedIndex(i);setHeroEdit(true);window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'close-me'}));}}:undefined} title={activeSpace.title} branding={{accent:typeof activeSpace.branding?.accent==='string'?activeSpace.branding.accent:undefined,font:typeof activeSpace.branding?.font==='string'?activeSpace.branding.font:undefined}} vocabulary={activeSpace.vocabulary} blocks={blocks}/>
      </div>}
      {heroNavigation}
      {heroEdit&&owned&&activeSpace&&loadedSpace===activeSpace.id&&<WorkspacePanel appearance="editor" title="+ · Vitrine" subtitle={activeSpace.title} onClose={()=>setHeroEdit(false)} footer={<Button className="w-full" loading={saving} onClick={saveVitrine}>Enregistrer</Button>}>
      <details className="mb-3 border-b border-line pb-2"><summary className="cursor-pointer text-sm font-bold">Gérer les sections</summary><fieldset disabled={saving} className="mt-3 min-w-0"><BlockStructure universe={activeSpace.universe} blocks={blocks} selected={selectedIndex} onSelect={setSelectedIndex} onChange={setBlocks}/></fieldset></details>
      <label className="mb-3 block text-xs font-semibold">Section<select aria-label="Section à modifier" value={selectedIndex===null?'':String(selectedIndex)} onChange={e=>setSelectedIndex(e.target.value===''?null:Number(e.target.value))} className="mt-1 w-full rounded-md border border-line bg-white p-2 text-sm"><option value="">Choisir une section</option>{blocks.map((block,i)=><option key={i} value={i}>{block.title||block.type}</option>)}</select></label>
      <fieldset disabled={saving} className="min-w-0"><SpaceEditor propertiesOnly blocks={blocks} causalContext={causalContext} onChange={setBlocks} selectedIndex={selectedIndex} onSelectIndex={setSelectedIndex}/></fieldset>
      {selectedIndex===heroIndex&&heroIndex>=0&&<div className="mt-3"><Button size="sm" variant="outline" disabled={saving} onClick={()=>{if(!window.confirm("Lier le titre, le sous-titre et les informations du profil à votre identité ? Les valeurs personnalisées restent dans le brouillon mais les références LIVE deviennent prioritaires."))return;setBlocks(prev=>prev.map((block,i)=>i===heroIndex?{...block,profile:{name:"",...block.profile},bindings:{...block.bindings,title:{version:1,mode:"live",source:"workspace.title"},subtitle:{version:1,mode:"live",source:"identity.headline"},name:{version:1,mode:"live",source:"identity.display_name"},role:{version:1,mode:"live",source:"identity.headline"},location:{version:1,mode:"live",source:"identity.city"},description:{version:1,mode:"live",source:"identity.bio"}}}:block))}}>Lier à ME</Button></div>}
      </WorkspacePanel>}
      <section id="workspace-minisite" className="mx-auto max-w-[1500px] min-w-0 px-5 py-6 sm:px-8" aria-label="Ordinateur et mobile">
      <EditorToolbar title={activeSpace?.title||'Vitrine'} state={draftState({available:owned&&loadedSpace===activeSpace?.id,busy:saving,dirty,saved:!!vitrine&&!vitrine.legacy_seed})} revision={vitrine?revision:undefined} onSave={saveVitrine} canSave={owned&&loadedSpace===activeSpace?.id} description="Mini-site · brouillon privé"/>
      {activeSpace&&loadedSpace===activeSpace.id&&<><WorkspaceDeviceCanvas desktop={canvas} mobile={canvas} actions={owned?<div className="union-section-controls" aria-label="Sections de la vitrine"><div><p className="text-sm font-bold">Modifier une section</p><p className="text-sm text-muted">Chaque commande ouvre le contenu correspondant.</p></div><div className="union-section-grid">{blocks.map((block,i)=><button type="button" key={i} disabled={saving} className="union-section-action" onClick={()=>{setSelectedIndex(i);setHeroEdit(true);window.dispatchEvent(new CustomEvent(WORKSPACE_COMMAND,{detail:'close-me'}))}}><Pencil size={20}/><span>{block.title||block.type}</span></button>)}</div></div>:undefined}/>{owned&&<details className="mt-6 border border-line p-4"><summary className="cursor-pointer font-semibold">Publication et versions</summary><PublishPilot workspace={activeSpace.id} slug={activeSpace.slug} dirty={dirty}/>{history.map(entry=><div key={entry.revision} className="mt-2 flex justify-between gap-2"><span>Version {entry.revision}</span><Button variant="outline" size="sm" disabled={saving||activeSpace.published} onClick={()=>restore(entry.revision)}>Restaurer</Button></div>)}</details>}</>}
      </section>
      {workspaceTools}
    </section>
  }
  return (
    <div className="space-y-7">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Mini-site</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          La vitrine de mon espace
        </h2>
        <p className="mt-4 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
          Chaque espace possède sa propre vitrine : textes, images, listes, sections, couleurs. Édition
          visuelle — aucun JSON à écrire.
        </p>
      </div>

      {spaces.length === 0 ? (
        <Card className="px-6 py-12 text-center text-[0.88rem] text-muted">
          Créez d’abord un espace de travail depuis « Espaces ».
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
          <aside>
            <Card className="p-4">
              <p className="mb-3 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">
                Espaces
              </p>
              <ul className="space-y-1">
                {spaces.map((space) => (
                  <li key={space.id}>
                    <button
                      disabled={saving}
                      onClick={() => {
                        if (space.id === activeSpace?.id) return;
                        if (dirty && !window.confirm('Changer d’espace sans enregistrer le brouillon ?')) return;
                        setActiveSpace(space.id);
                      }}
                      className={`w-full px-3 py-2.5 text-left text-[0.8rem] transition-colors ${
                        activeSpace?.id === space.id ? 'bg-ink text-white' : 'text-ink2 hover:bg-sand'
                      }`}
                    >
                      <span className="block truncate font-semibold">{space.title}</span>
                      <span className="block truncate text-[0.66rem] uppercase tracking-[0.12em] opacity-70">
                        {space.universe}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            {activeSpace && (
              <Card className="mt-4 p-4">
                <p className="mb-3 flex items-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">
                  <Palette size={13} /> Identité
                </p>
                <div className="space-y-3">
                  <Field label="Couleur d’accent">
                    <input
                      type="color"
                      value={(activeSpace.branding?.accent as string) || '#0a0a0a'}
                      onChange={(e) =>
                        updateSpace(activeSpace.id, {
                          branding: { ...activeSpace.branding, accent: e.target.value },
                        })
                      }
                      className="h-9 w-full cursor-pointer border border-line bg-white p-1"
                    />
                  </Field>
                  <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
                    <span className="text-[0.75rem] text-muted">Publication</span>
                    <Badge tone="neutral">Privée · Test</Badge>
                  </div>
                  <Button variant="outline" size="sm" className="w-full" disabled={loadedSpace !== activeSpace.id} onClick={() => { setVisualEdit(false); setPreviewSpaceId(activeSpace.id); }} icon={<Eye size={13} />}>
                    Voir la vitrine
                  </Button>
                  <p className="text-[0.72rem] leading-relaxed text-muted">Aperçu privé, sans publication sur Internet.</p>
                </div>
              </Card>
            )}
          </aside>

          <div>
            <Card className="p-5">
              <EditorToolbar title={activeSpace?.title||'Vitrine'} state={draftState({available:owned&&loadedSpace===activeSpace?.id,busy:saving,dirty,saved:!!vitrine&&!vitrine.legacy_seed})} revision={vitrine?revision:undefined} onSave={saveVitrine} canSave={owned&&loadedSpace===activeSpace?.id} description="Vitrine · modifications privées, publication distincte" actions={<><Button variant="outline" size="sm" disabled={!activeSpace||loadedSpace!==activeSpace.id} onClick={()=>{setVisualEdit(false);if(activeSpace)setPreviewSpaceId(activeSpace.id)}} icon={<Eye size={13}/>}>Aperçu</Button><Button variant="outline" size="sm" disabled={!owned||!activeSpace||loadedSpace!==activeSpace.id||saving} onClick={()=>{setVisualEdit(true);setSelectedIndex(0);if(activeSpace)setPreviewSpaceId(activeSpace.id)}} icon={<Pencil size={13}/>}>Éditer en direct</Button></>}/>
              {vitrine?.legacy_seed&&<p role="status" className="mb-4 border border-line p-4 text-sm">Ancien modèle non personnalisé reconnu. Un modèle vierge est affiché ; vos données enregistrées ne seront remplacées que lorsque vous enregistrerez volontairement ce brouillon.</p>}
              {owned&&loadedSpace===activeSpace?.id&&<div className="mb-5 border border-line p-4"><p className="index-tag">UNION HISTORY · Brouillons privés</p><p className="mt-2 text-sm font-bold">Version {revision}</p><p className="mt-2 text-xs text-muted">Jusqu’à 10 versions antérieures du contenu. Les références vivantes restent vivantes. Ce n’est pas un archivage contractuel.</p>{history.map(entry=><div key={entry.revision} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><span className="text-sm">Version {entry.revision} · archivée le {new Date(entry.saved_at).toLocaleString('fr-FR')}</span><Button variant="outline" size="sm" disabled={saving||!!activeSpace?.published} onClick={()=>restore(entry.revision)}>Restaurer</Button></div>)}</div>}
              {owned&&activeSpace&&loadedSpace===activeSpace.id&&<PublishPilot key={activeSpace.id} workspace={activeSpace.id} slug={activeSpace.slug} dirty={dirty}/>}
              {!previewOpen && activeSpace && loadedSpace === activeSpace.id && <fieldset disabled={saving||!owned} className="min-w-0"><SpaceEditor key={activeSpace.id} blocks={blocks} causalContext={causalContext} onChange={setBlocks} /></fieldset>}
            </Card>
          </div>
        </div>
      )}

      {previewOpen && activeSpace && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-white" role="dialog" aria-modal="true" aria-label="Prévisualisation privée de la vitrine">
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-3">
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">{visualEdit ? 'Édition visuelle privée' : 'Prévisualisation privée'}</p>
              <p className="text-sm font-semibold">{activeSpace.title} · {dirty?'Modifications non enregistrées':vitrine&&!vitrine.legacy_seed?'Brouillon enregistré':'Nouveau brouillon'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" disabled={!owned||saving} onClick={() => setVisualEdit(v => !v)} icon={visualEdit ? <Eye size={13} /> : <Pencil size={13} />}>
                {visualEdit ? 'Aperçu' : 'Modifier'}
              </Button>
              {visualEdit && <Button size="sm" disabled={!owned} loading={saving} onClick={saveVitrine} icon={<Save size={13} />}>Enregistrer le brouillon</Button>}
              <Button autoFocus variant="outline" size="sm" onClick={() => setPreviewSpaceId(null)} icon={<X size={14} />}>
                Retour à l’éditeur
              </Button>
            </div>
          </div>
          {visualEdit?<div className="p-3 sm:p-5"><EditorWorkspace disabled={saving||!owned}
            structure={<BlockStructure universe={activeSpace.universe} blocks={blocks} selected={selectedIndex} onSelect={setSelectedIndex} onChange={setBlocks}/>}
            canvas={<div className="overflow-hidden border border-line"><UniversalSite
            privateMedia
            causalContext={causalContext}
            editing={visualEdit ? { selected: selectedIndex, onSelect: setSelectedIndex } : undefined}
            title={activeSpace.title}
            branding={{ accent: typeof activeSpace.branding?.accent === 'string' ? activeSpace.branding.accent : undefined, font: typeof activeSpace.branding?.font === 'string' ? activeSpace.branding.font : undefined }}
            vocabulary={activeSpace.vocabulary}
            blocks={blocks}
            identity={spacesData?.identity ? {
              display_name: spacesData.identity.display_name,
              headline: spacesData.identity.headline ?? undefined,
              bio: spacesData.identity.bio ?? undefined,
              city: spacesData.identity.city ?? undefined,
            } : null}
          /></div>}
            properties={<SpaceEditor key={activeSpace.id} propertiesOnly blocks={blocks} causalContext={causalContext} onChange={setBlocks} selectedIndex={selectedIndex} onSelectIndex={setSelectedIndex}/>}
            canvasLabel="Aperçu"/>
          </div>:<UniversalSite
            privateMedia
            causalContext={causalContext}
            editing={visualEdit ? { selected: selectedIndex, onSelect: setSelectedIndex } : undefined}
            title={activeSpace.title}
            branding={{ accent: typeof activeSpace.branding?.accent === 'string' ? activeSpace.branding.accent : undefined, font: typeof activeSpace.branding?.font === 'string' ? activeSpace.branding.font : undefined }}
            vocabulary={activeSpace.vocabulary}
            blocks={blocks}
            identity={spacesData?.identity ? {
              display_name: spacesData.identity.display_name,
              headline: spacesData.identity.headline ?? undefined,
              bio: spacesData.identity.bio ?? undefined,
              city: spacesData.identity.city ?? undefined,
            } : null}
          />}

        </div>
      )}

      {profile && (
      <Card className="p-6">
        <h3 className="mb-5 border-b border-line pb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">
          Ma vitrine professionnelle (profil)
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de la structure">
            <Input
              value={profile.business_name}
              onChange={(e) => saveProfile({ business_name: e.target.value })}
            />
          </Field>
          <Field label="Ville">
            <Input value={profile.city || ''} onChange={(e) => saveProfile({ city: e.target.value })} />
          </Field>
          <Field label="Bio" className="sm:col-span-2">
            <TextareaCompact value={profile.bio || ''} onChange={(value) => saveProfile({ bio: value })} />
          </Field>
        </div>
      </Card>
      )}
    </div>
  );
}

function TextareaCompact({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={4}
      className="w-full rounded-none border border-line bg-white px-3.5 py-2 text-sm leading-relaxed outline-none focus:border-clay"
    />
  );
}
