import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, ImagePlus, Loader2, Plus, Trash2 } from 'lucide-react';
import { uploadFile } from '../lib/api';
import PrivateMediaImage from './PrivateMediaImage';
import MediaLibraryPicker from './MediaLibraryPicker';
import { Button, Field, Input, Select, Textarea, useToast } from './ui';
import type {CausalContext,CausalField} from '../lib/causalTypes';
import type {UniversalBlock} from '../lib/blockTypes';
import {COMPONENTS,emptyComponent} from '../../api/_components.js';
import {resolveBinding} from '../../api/_causality.js';
import {moveBlock,removeBlock} from '../lib/editorStructure';

export type SpaceBlock=UniversalBlock;
export const BLOCK_TYPES=COMPONENTS;
interface Props {
  blocks: SpaceBlock[];
  causalContext?: CausalContext;
  onChange: (blocks: SpaceBlock[]) => void;
  selectedIndex?: number | null;
  onSelectIndex?: (index: number | null) => void;
  propertiesOnly?: boolean;
}

export function emptyBlock(type:SpaceBlock['type']):SpaceBlock{return emptyComponent(type) as SpaceBlock;}

/**
 * Éditeur visuel de vitrine — aucun JSON demandé à l’utilisateur.
 * Les mêmes qualités que l’éditeur de mini-site Mariage : textes, images,
 * listes, thèmes et couleurs, avec réordonnancement.
 */
export default function SpaceEditor({ blocks, onChange, selectedIndex, onSelectIndex, causalContext, propertiesOnly=false }: Props) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState<string | null>(null);
  const [localIndex, setLocalIndex] = useState<number | null>(0);
  const openIndex = selectedIndex !== undefined ? selectedIndex : localIndex;
  const setOpenIndex = onSelectIndex || setLocalIndex;
  const latest=useRef(blocks);latest.current=blocks;
  const mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);

  useEffect(() => {
    if (blocks.length === 0) onChange([emptyBlock('hero')]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (index: number, patch: Partial<SpaceBlock>) => {
    const next = [...blocks];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const bindingControl=(index:number,field:CausalField,label:string,source:string,custom:string)=>{
    const block=blocks[index],binding=block.bindings?.[field];
    if(!causalContext)return null;
    const value=resolveBinding(field,binding,causalContext,custom);
    return <div className="space-y-1"><Field label={label+' · Source'}><Select value={binding?.mode||'custom'} onChange={e=>{
      const bindings={...block.bindings};
      if(e.target.value==='live')bindings[field]={version:1,mode:'live',source};
      else if(e.target.value==='snapshot')bindings[field]={version:1,mode:'snapshot',value};
      else delete bindings[field];
      update(index,{bindings});
    }}><option value="custom">Personnalisé</option><option value="live">Lié à la source</option><option value="snapshot">Valeur figée</option></Select></Field>
    {binding&&<p className="text-xs text-muted">Valeur affichée : {value||'Non renseignée'}. {binding.mode==='live'&&source.startsWith('identity.')?'Aperçu privé uniquement.':''}</p>}</div>;
  };

  const move = (index: number, direction: -1 | 1) => {
    const next=moveBlock(blocks,openIndex,index,direction);onChange(next.blocks);setOpenIndex(next.selected);
  };

  const upload = async (file: File | undefined, index: number) => {
    if (!file) return;
    const original=blocks[index];
    setUploading(`${index}`);
    try {
      const url = await uploadFile(file);
      if(!mounted.current)return;
      const current=latest.current,at=current.indexOf(original);
      if(at<0){toast('Le bloc a changé pendant le téléversement. Retrouvez l’image dans la bibliothèque.','info');return;}
      onChange(current.map((b,i)=>i===at?{...b,image:url}:b));
      toast('Image téléversée.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Téléversement impossible.', 'error');
    } finally {
      if(mounted.current)setUploading(null);
    }
  };

  return (
    <div className="space-y-4">
      {propertiesOnly&&openIndex===null&&<p className="text-sm text-muted">Sélectionnez un bloc dans la structure.</p>}
      {blocks.map((block, index) => propertiesOnly&&index!==openIndex?null:(
        <div key={index} className="border border-line">
          {!propertiesOnly&&<div className="flex items-center justify-between gap-3 border-b border-line bg-ivory/60 px-4 py-2.5">
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em]"
            >
              {openIndex === index ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {BLOCK_TYPES.find((type) => type.id === block.type)?.label || block.type}
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={() => move(index, -1)}
                className="grid h-7 w-7 place-items-center text-muted hover:bg-sand hover:text-ink"
                aria-label="Monter"
              >
                <ChevronUp size={13} />
              </button>
              <button
                onClick={() => move(index, 1)}
                className="grid h-7 w-7 place-items-center text-muted hover:bg-sand hover:text-ink"
                aria-label="Descendre"
              >
                <ChevronDown size={13} />
              </button>
              <button
                onClick={() => {
                  const next=removeBlock(blocks,openIndex,index);onChange(next.blocks);setOpenIndex(next.selected);
                }}
                className="grid h-7 w-7 place-items-center text-muted hover:bg-red-50 hover:text-red-600"
                disabled={blocks.length<=1}
                aria-label="Supprimer le bloc"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>}

          {openIndex === index && (
            <div className="space-y-4 p-4">
              {block.type === 'hero' && (
                <>
                  <Field label="Sur-titre">
                    <Input value={block.eyebrow || ''} onChange={(e) => update(index, { eyebrow: e.target.value })} />
                  </Field>
                  {bindingControl(index,'title','Titre','workspace.title',block.title||'')}
                  {!block.bindings?.title&&<Field label="Titre"><Input value={block.title || ''} onChange={(e) => update(index, { title: e.target.value })} /></Field>}
                  <Field label="Sous-titre">
                    <Input
                      value={block.subtitle || ''}
                      onChange={(e) => update(index, { subtitle: e.target.value })}
                    />
                  </Field>
                  <Field label="Bouton">
                    <Input value={block.cta || ''} onChange={(e) => update(index, { cta: e.target.value })} />
                  </Field>
                  <div className="border-t border-line pt-4 space-y-3">
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(block.profile)} onChange={e=>update(index,{profile:e.target.checked?{name:''}:undefined})}/> Carte de présentation</label>
                    {block.profile&&<>
                      {([['name','Nom affiché','identity.display_name'],['role','Métier / rôle','identity.headline'],['location','Lieu ou zone d’intervention','identity.city'],['description','Présentation courte','identity.bio']] as const).map(([field,label,source])=><div key={field} className="space-y-2">{bindingControl(index,field,label,source,block.profile?.[field]||'')}{!block.bindings?.[field]&&<Field label={label}><Input value={block.profile?.[field]||''} onChange={e=>update(index,{profile:{name:'',...block.profile,[field]:e.target.value}})}/></Field>}</div>)}
                      <Field label="Photo de profil" hint="Choisissez une image autorisée à être présentée. L’aperçu reste privé."><Input value={block.profile.photo||''} onChange={e=>update(index,{profile:{name:'',...block.profile,photo:e.target.value}})} placeholder="/images/… ou https://…"/></Field>
                      <MediaLibraryPicker onSelect={photo=>update(index,{profile:{name:'',...block.profile,photo}})}/>
                      {block.profile.photo&&<PrivateMediaImage src={block.profile.photo} alt="Photo de profil" className="h-24 w-24 object-cover"/>}
                    </>}
                  </div>
                </>
              )}

              {(block.type === 'intro' || block.type === 'text') && (
                <>
                  <Field label="Titre">
                    <Input value={block.title || ''} onChange={(e) => update(index, { title: e.target.value })} />
                  </Field>
                  <Field label="Texte">
                    <Textarea
                      value={block.body || ''}
                      onChange={(e) => update(index, { body: e.target.value })}
                      rows={5}
                    />
                  </Field>
                </>
              )}

              {(block.type === 'list' || block.type === 'agenda' || block.type === 'gallery' || block.type === 'faq') && (
                <>
                  <Field label="Titre">
                    <Input value={block.title || ''} onChange={(e) => update(index, { title: e.target.value })} />
                  </Field>
                  <div className="space-y-3">
                    {(block.items || []).map((item, itemIndex) => (
                      <div key={itemIndex} className="union-editor-item space-y-3 border border-line p-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold">{block.type==='faq'?'Question':'Élément'} {itemIndex+1}</span><div className="flex items-center gap-1">{([-1,1] as const).map(direction=><button type="button" key={direction} disabled={itemIndex+direction<0||itemIndex+direction>=(block.items||[]).length} aria-label={direction===-1?`Monter l’élément ${itemIndex+1}`:`Descendre l’élément ${itemIndex+1}`} className="grid min-h-11 w-11 place-items-center rounded-md text-muted disabled:opacity-30" onClick={()=>{const items=[...(block.items||[])];const target=itemIndex+direction;if(target<0||target>=items.length)return;[items[itemIndex],items[target]]=[items[target],items[itemIndex]];update(index,{items})}}>{direction===-1?<ChevronUp size={18}/>:<ChevronDown size={18}/>}</button>)}<button type="button" aria-label={`Dupliquer l’élément ${itemIndex+1}`} className="grid min-h-11 w-11 place-items-center rounded-md text-muted" onClick={()=>{const items=[...(block.items||[])];items.splice(itemIndex+1,0,{...item});update(index,{items})}}><Copy size={17}/></button></div></div>
                        <Input
                          value={item.title || ''}
                          onChange={(e) => {
                            const items = [...(block.items || [])];
                            items[itemIndex] = { ...items[itemIndex], title: e.target.value };
                            update(index, { items });
                          }}
                          aria-label={block.type==='faq'?'Question':'Intitulé'}
                          placeholder={block.type==='faq'?'Question':'Intitulé'}
                        />
                        {block.type === 'gallery' && (
                          <div className="space-y-2">
                            {item.image && <PrivateMediaImage src={item.image} alt="" className="h-28 w-full object-cover" />}
                            <MediaLibraryPicker onSelect={(image) => {
                              const items = [...(block.items || [])];
                              items[itemIndex] = { ...items[itemIndex], image };
                              update(index, { items });
                            }} />
                          </div>
                        )}
                        {block.type !== 'gallery' && block.type !== 'faq' && (
                          <Input
                            value={item.meta || ''}
                            onChange={(e) => {
                              const items = [...(block.items || [])];
                              items[itemIndex] = { ...items[itemIndex], meta: e.target.value };
                              update(index, { items });
                            }}
                            placeholder={block.type === 'agenda' ? 'Date' : 'Précision (durée, lieu…)'}
                          />
                        )}
                        {(block.type==='list'||block.type==='agenda'||block.type==='faq')&&<Textarea aria-label={block.type==='faq'?'Réponse':'Description'} rows={3} value={item.body||''} onChange={e=>{const items=[...(block.items||[])];items[itemIndex]={...items[itemIndex],body:e.target.value};update(index,{items})}} placeholder={block.type==='faq'?'Réponse':'Description facultative'}/>}
                        <div className="flex justify-end">
                          <button
                            onClick={() =>
                              {if(window.confirm("Supprimer cet élément du brouillon ?"))update(index, { items: (block.items || []).filter((_, i) => i !== itemIndex) })}
                            }
                            className="grid min-h-11 w-11 place-items-center rounded-md text-muted hover:text-red-600"
                            aria-label="Supprimer l’item"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => update(index, { items: [...(block.items || []), { title: '' }] })}
                      icon={<Plus size={13} />}
                    >
                      {block.type==='faq'?'Ajouter une question':'Ajouter un élément'}
                    </Button>
                  </div>
                </>
              )}

              {block.type === 'video' && (
                <>
                  <Field label="Titre">
                    <Input value={block.title || ''} onChange={(e) => update(index, { title: e.target.value })} />
                  </Field>
                  <Field label="Description">
                    <Input value={block.body || ''} onChange={(e) => update(index, { body: e.target.value })} />
                  </Field>
                  <Field label="Adresse de la vidéo" hint="YouTube, Vimeo ou fichier vidéo.">
                    <Input value={block.url || ''} onChange={(e) => update(index, { url: e.target.value })} placeholder="https://" />
                  </Field>
                </>
              )}

              {block.type === 'contact' && (
                <>
                  <Field label="Titre">
                    <Input value={block.title || ''} onChange={(e) => update(index, { title: e.target.value })} />
                  </Field>
                  <Field label="E-mail">
                    <Input value={block.email || ''} onChange={(e) => update(index, { email: e.target.value })} />
                  </Field>
                  <Field label="Adresse">
                    <Input
                      value={block.address || ''}
                      onChange={(e) => update(index, { address: e.target.value })}
                    />
                  </Field>
                </>
              )}

              {block.type !== 'contact' && block.type !== 'video' && block.type !== 'faq' && (
                <div className="space-y-2">
                  <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink2">
                    Image
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      value={block.image || ''}
                      onChange={(e) => update(index, { image: e.target.value })}
                      placeholder="/images/… ou https://…"
                      className="flex-1"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 border border-line bg-white px-3 py-2 text-[0.78rem] hover:border-clay hover:text-clay">
                      {uploading === `${index}` ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <ImagePlus size={14} />
                      )}
                      Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => upload(e.target.files?.[0], index)}
                      />
                    </label>
                  </div>
                  {(block.type === 'hero' || block.type === 'intro') && (
                    <MediaLibraryPicker onSelect={(image) => update(index, { image })} />
                  )}
                  {block.image && (
                    <PrivateMediaImage src={block.image} alt="" className="h-32 w-full border border-line object-cover" />
                  )}
                </div>
              )}

              <div className="border-t border-line pt-4">
                <span className="mb-2 block text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink2">
                  Type de bloc
                </span>
                <Select
                  value={block.type}
                  onChange={(e) => {const type=e.target.value as SpaceBlock['type'];if(type===block.type)return;if(block.bindings&&type!=='hero'&&!window.confirm('Changer le type et retirer les liens de cette couverture ?'))return;const next={...block,type};if(type!=='hero'){delete next.bindings;delete next.profile}onChange(blocks.map((b,i)=>i===index?next:b))}}
                >
                  {BLOCK_TYPES.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}
        </div>
      ))}

      {!propertiesOnly&&<div className="flex flex-wrap gap-2 border-t border-line pt-4">
        {BLOCK_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => {onChange([...blocks, emptyBlock(type.id as SpaceBlock['type'])]);setOpenIndex(blocks.length)}}
            className="inline-flex items-center gap-1.5 border border-dashed border-line px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-ink2 transition-colors hover:border-clay hover:text-clay"
          >
            <Plus size={13} /> {type.label}
          </button>
        ))}
      </div>}
    </div>
  );
}
