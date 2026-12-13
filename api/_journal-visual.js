// Allowlisted, bundled editorial photographs only. No remote URL or claimed generated image.
export const COVERS=[
 ['','Automatique · illustration existante'],
 ['/images/ceremony.jpg','Cérémonie'],['/images/flowers.jpg','Fleurs'],['/images/table.jpg','Table et réception'],['/images/venue.jpg','Lieu'],
 ...['artiste','association','culture','entreprise','evenement','mariage','personnalise','personnel','portefeuille','professionnel','territoire','tourisme'].map(id=>['/images/universes/'+id+'.jpg',id])
];
export const STYLES={editorial:'Photographie éditoriale',illustration:'Illustration originale',documentary:'Reportage documentaire',minimal:'Composition minimaliste'};
export function visualSettings(raw={}){
 const cover=raw.cover??'',visualStyle=raw.visualStyle??'editorial';
 if(!COVERS.some(([path])=>path===cover)||!Object.hasOwn(STYLES,visualStyle))throw Error('Direction artistique invalide.');
 return {cover,visualStyle};
}
export function visualBrief(raw,scopeCover){
 const {cover,visualStyle}=visualSettings(raw);
 const subject=[String(raw.title||''),String(raw.notes||'')].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 let chosen=scopeCover;
 if(/\b(central park|new york|illustration|dessin|croquis|peinture)\b/.test(subject))chosen='/images/universes/culture.jpg';
 else if(/\b(fleurs|bouquet|fleuriste|floral)\b/.test(subject))chosen='/images/flowers.jpg';
 else if(/\b(menu|traiteur|repas|table|gastronomie)\b/.test(subject))chosen='/images/table.jpg';
 else if(/\b(ceremonie|alliances|voeux)\b/.test(subject))chosen='/images/ceremony.jpg';
 else if(/\b(chateau|domaine|lieu de reception)\b/.test(subject))chosen='/images/venue.jpg';
 const safe=COVERS.some(([p])=>p===chosen&&p)?chosen:'/images/universes/personnalise.jpg';
 return {image:cover||safe,source:cover?'manual':'catalogue',prompt:'Créer une image originale de couverture de magazine, format paysage 4:3, '+STYLES[visualStyle]+'. Sujet principal : '+String(raw.title||'').trim()+'. Intention : '+String(raw.notes||'').trim().slice(0,1200)+'. Composition éditoriale soignée, lumière naturelle, espace de respiration, sans texte ni logo. Ne pas inventer une œuvre réelle ou un reportage authentique ; ne pas reproduire une personne privée identifiable. Visuel conceptuel à valider avant publication.'};
}
