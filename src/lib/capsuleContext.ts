export type CapsuleLink={label:string;to:string};
export type CapsuleSummary={title:string;subtitle?:string;links:CapsuleLink[];metrics?:{label:string;value:string|number}[];actions?:{label:string;run:()=>void;disabled?:boolean}[]};
export const CAPSULE_CONTEXT_EVENT='union:capsule-context';
