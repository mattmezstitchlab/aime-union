const dedicated=new Set(["planner","photographe","videaste","dj","decorateur","officiant","patissier","lieu","menuisier","fleuriste","chef","coiffeur","electricien","loueur","maquilleur","estheticien","designer"]);
export function professionCover(id:string|undefined,fallback?:string){return id&&dedicated.has(id)?'/images/metiers/'+id+'.png':fallback||'/images/universes/professionnel.jpg';}
