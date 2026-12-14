import type {VitrineProfile} from './vitrineProfiles';
import type {CausalBindings} from './causalTypes';
export type BlockKind='hero'|'intro'|'gallery'|'text'|'list'|'agenda'|'contact'|'video'|'faq';
export interface UniversalBlock {
 type:BlockKind;
 layout?:'editorial'|'cards'|'timeline';
 profile?:VitrineProfile;
 bindings?:CausalBindings;
 eyebrow?:string;title?:string;body?:string;subtitle?:string;image?:string;cta?:string;
 items?:{title:string;meta?:string;body?:string;image?:string}[];
 email?:string;address?:string;url?:string;
}
