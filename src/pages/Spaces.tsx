import MySpaces from '../components/MySpaces';
import WorkshopOverview from '../components/WorkshopOverview';
import { Link } from 'react-router-dom';
import {useSpaces} from '../contexts/SpacesContext';
import {UNIVERSES} from '../lib/universes';

export default function Spaces() {
  const {activeSpace}=useSpaces();
  const cover=UNIVERSES.find(u=>u.id===activeSpace?.universe)?.cover||'/images/universes/professionnel.jpg';
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-[1500px] px-5 py-12 sm:px-8 sm:py-16">
        <section className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]"><div><p className="index-tag mb-3">[ESPACES]</p>
        <h1 className="max-w-[16ch] text-[2.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] sm:text-[3.6rem]">
          Tout commence par un lien.
        </h1>
        <p className="mt-6 max-w-2xl text-[1rem] leading-relaxed text-muted">
          Vos espaces, vos univers, vos vitrines. Un seul compte, une seule identité — et la liberté de
          créer d’autres espaces quand vous en avez besoin.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/plus" className="border border-ink bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white">+ Studio ONE</Link>
          <Link to="/agenda-personnel" className="border border-line px-5 py-3 text-xs font-semibold uppercase tracking-widest">Agenda personnel</Link>
          <Link to="/relations" className="border border-line px-5 py-3 text-xs font-semibold uppercase tracking-widest">Mes relations</Link>
          <Link to="/control" className="border border-line px-5 py-3 text-xs font-semibold uppercase tracking-widest">État du système</Link>
        </div>
        </div><div className="relative hidden h-[250px] overflow-hidden border border-line bg-sand lg:block"><img src={cover} alt="" className="h-full w-full object-cover grayscale"/><span className="absolute bottom-3 left-3 bg-white px-3 py-2 text-xs font-bold uppercase tracking-widest">{activeSpace?.title||'UNION · Univers'}</span></div></section>
        <div className="mt-12">
          <MySpaces />
        </div>
        <WorkshopOverview compact space={activeSpace}/>
      </main>
    </div>
  );
}
