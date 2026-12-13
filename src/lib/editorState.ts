export type DraftState='unavailable'|'saving'|'dirty'|'saved'|'new';
export function draftState({available=true,busy=false,dirty=false,saved=false}:{available?:boolean;busy?:boolean;dirty?:boolean;saved?:boolean}):DraftState{
 return !available?'unavailable':busy?'saving':dirty?'dirty':saved?'saved':'new';
}
export const DRAFT_LABELS:Record<DraftState,string>={unavailable:'Édition indisponible',saving:'Enregistrement en cours…',dirty:'Modifications non enregistrées',saved:'Brouillon enregistré',new:'Nouveau brouillon'};
export function journalFingerprint(a:Record<string,unknown>){return JSON.stringify(['context','title','notes','tone','body','format','length','audience','cover','visualStyle'].map(k=>a[k]??''))}
