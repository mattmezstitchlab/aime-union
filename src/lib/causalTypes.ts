export type CausalField='title'|'subtitle'|'name'|'role'|'location'|'description';
export type CausalBinding={version:1;mode:'live';source:string}|{version:1;mode:'snapshot';value:string};
export type CausalBindings=Partial<Record<CausalField,CausalBinding>>;
export type CausalContext={workspaceTitle:string;audience:'owner'|'public';identity?:{display_name?:string|null;headline?:string|null;city?:string|null;bio?:string|null}|null};
