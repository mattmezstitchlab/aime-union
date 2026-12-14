export const FORMATS={magazine:'Magazine',guide:'Guide pratique',story:'Récit de création',case:'Étude de cas',interview:'Préparation d’entretien'};
export const LENGTHS={short:{label:'Court',min:180,max:300,tokens:900},medium:{label:'Standard',min:350,max:550,tokens:1800},long:{label:'Approfondi',min:650,max:950,tokens:3200}};
export const QUESTIONS={
 magazine:['Quelle scène ou image ouvre le sujet ?','Quel parti pris distingue ce regard ?','Quel détail concret éclaire ce choix ?','Quelle perspective nouvelle proposer au lecteur ?'],
 guide:['Quel problème résoudre ?','Quelles étapes décrire ?','Quels pièges et limites expliquer ?','Quelle action entreprendre ensuite ?'],
 story:['Quelle intention a déclenché le projet ?','Quels choix de création sont réels ?','Quelles difficultés documenter ?','Quel enseignement partager ?'],
 case:['Quel besoin initial a été exprimé ?','Quelles contraintes sont documentées ?','Quels livrables confirmer ?','Quels résultats sont vérifiés ?'],
 interview:['Comment présenteriez-vous le sujet avec vos propres mots ?','Quel choix a été déterminant ?','Quel obstacle vous a amené à changer de perspective ?','Que souhaitez-vous explorer ensuite ?']
};
export function editorialSettings(raw={}){
 const format=raw.format??'magazine',length=raw.length??'medium',audience=raw.audience??'';
 if(!Object.hasOwn(FORMATS,format)||!Object.hasOwn(LENGTHS,length)||typeof audience!=='string'||audience.trim().length>180)throw Error('Paramètres éditoriaux invalides.');
 return {format,length,audience:audience.trim()};
}
export function editorialInstructions(settings){
 const s=editorialSettings(settings),l=LENGTHS[s.length];
 return ['Écris en français un article centré sur le titre et le sujet réels, pas une fiche métier. Le métier sert uniquement à trouver un angle pertinent.',
 'Format : '+FORMATS[s.format]+'. Longueur cible : '+l.min+' à '+l.max+' mots.',
 'Propose un chapeau vivant, des intertitres spécifiques au sujet (préfixe ##), des paragraphes développés et une conclusion qui apporte une perspective nouvelle.',
 'Évite les phrases creuses, les listes répétitives, les slogans et les reformulations du titre. Chaque section apporte une idée distincte et un exemple concret, éventuellement hypothétique et signalé comme tel.',
 'N’invente aucun parcours personnel, client, citation, chiffre, prix, source, expérience ni résultat. Signale les faits à vérifier. Ne mentionne pas des champs métier sans rapport avec le sujet.',
 s.format==='interview'?'Rédige des questions originales et des pistes de relance, sans réponses fictives.':'Rédige de la prose, pas un plan ou une série de questions.',
 'Aucun conseil médical, juridique ou financier personnalisé. Aucun HTML. Retourne seulement le contenu, sans répéter le titre fourni.'].join('\n');
}
export function editorialQuality(body){
 const clean=String(body||'').trim();
 const words=clean.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[];
 const sentences=clean.split(/[.!?\n]+/).map(x=>x.toLocaleLowerCase('fr').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim()).filter(x=>x.split(' ').length>=6);
 const seen=new Set(),duplicates=new Set();for(const s of sentences){if(seen.has(s))duplicates.add(s);seen.add(s)}
 return {words:words.length,headings:clean.split('\n').filter(s=>/^##\s+\S/.test(s)).length,duplicates:duplicates.size,generic:/préciser les attentes et les informations confirmées|un contenu utile doit distinguer les objectifs|une idée prend forme lorsqu/i.test(clean)};
}
export function articleBlocks(body){return String(body||'').split(/\n\s*\n/).flatMap(part=>part.split(/\n(?=##\s)/)).map(part=>part.trim()).filter(Boolean).map(part=>{const lines=part.split('\n');return /^##\s/.test(lines[0])?{heading:lines[0].replace(/^##\s+/,''),text:lines.slice(1).join('\n').trim()}:{heading:'',text:part}})}
