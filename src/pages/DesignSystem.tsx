import GridComposer from '../components/GridComposer';
import SpatialAtlas from '../components/SpatialAtlas';
import GridCompositionLab from '../components/GridCompositionLab';
import {GridControls} from '../components/GridGuides';
import InstrumentShowcase from '../components/InstrumentShowcase';
import {Link} from 'react-router-dom';
import {Button,Card} from '../components/ui';
import {COMPONENTS} from '../../api/_components.js';
import {THEMES} from '../lib/themes';
const palette=[['Encre','ink'],['Texte secondaire','ink2'],['Texte discret','muted'],['Papier','ivory'],['Surface','sand'],['Filet','line']] as const;
export default function DesignSystem(){
 return <main className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
 <p className="index-tag">AIME® · Référentiel graphique</p><h1 className="mt-4 text-5xl font-extrabold">Un langage.<br/>Des univers.</h1><p className="mt-4 max-w-2xl text-sm text-muted">Référentiel des composants réellement utilisés. Les spécimens interactifs sont identifiés et ne manipulent aucune donnée privée.</p>
 <section className="mt-10"><h2 className="text-2xl">GRID · Composition universelle</h2><p className="mt-3 text-sm text-muted">4 colonnes sur mobile, 8 sur tablette, 12 sur ordinateur. Rythme de 8 px et cadre partagé avec les héros.</p><div className="mt-4 rounded-xl border border-line p-4"><GridControls/><div className="aime-grid-layout mt-4 border border-line" aria-label="Exemple de composition"><div className="aime-grid-span-half min-h-24 border-r border-line bg-sand p-4">Demi-largeur</div><div className="aime-grid-span-half min-h-24 bg-white p-4">Demi-largeur</div><div className="aime-grid-span-all border-t border-line p-4">Pleine largeur</div></div></div></section>
 <GridComposer/>
 <GridCompositionLab/>
 <section className="mt-10"><SpatialAtlas/></section>
 <InstrumentShowcase/>
 <section className="mt-10"><h2 className="text-2xl">01. Couleurs</h2><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{palette.map(([label,id])=><Card key={id} className="overflow-hidden"><div className="h-24 border-b border-line" style={{background:'var(--color-'+id+')'}}/><div className="p-3"><p className="font-bold">{label}</p><p className="break-all font-mono text-xs text-muted">--color-{id}</p></div></Card>)}</div></section>
 <section className="mt-10"><h2 className="text-2xl">02. Typographie</h2><Card className="mt-4 space-y-4 p-5"><p className="index-tag">Archivo Narrow · Index</p><h3 className="text-5xl">AIME®.</h3><p className="text-xl font-bold">Archivo · Titres</p><p className="text-base">Archivo · Corps de texte. Une information lisible et un rythme éditorial.</p><p className="text-xs text-muted">Texte secondaire · Informations complémentaires.</p></Card></section>
 <section className="mt-10"><h2 className="text-2xl">03. Dimensions des commandes</h2><Card className="mt-4 flex flex-wrap items-center gap-3 p-5"><Button disabled size="sm">36 px</Button><Button disabled>44 px</Button><Button disabled size="lg" variant="outline">52 px</Button><p className="w-full text-xs text-muted">Spécimens non interactifs.</p></Card></section>
 <section className="mt-10"><h2 className="text-2xl">04. Composants</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{COMPONENTS.map(c=><Card key={c.id} className="p-4"><p className="index-tag">{c.group}</p><p className="mt-2 font-bold">{c.label}</p><p className="mt-2 text-sm text-muted">{c.description}</p></Card>)}</div></section>
 <section className="mt-10"><h2 className="text-2xl">05. Thèmes de vitrine mariage</h2><p className="mt-2 text-sm text-muted">Les thèmes restent indépendants des commandes de l’atelier.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{THEMES.map(t=><div key={t.id} className="border p-4" style={{background:t.bg,color:t.ink,borderColor:t.line,fontFamily:t.body}}><p className="font-bold">{t.name}</p><p className="mt-2 text-sm">{t.description}</p></div>)}</div></section><Link to="/control" className="mt-10 inline-block text-sm underline">État du système</Link>
 </main>
}
