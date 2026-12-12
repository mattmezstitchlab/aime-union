import MySpaces from '../components/MySpaces';
import { Link } from 'react-router-dom';

export default function Spaces() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <span className="text-[1rem] font-extrabold uppercase tracking-[-0.03em]">Union</span>
          <nav className="hidden items-center gap-8 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted md:flex">
            <a href="/" className="transition-opacity hover:opacity-60">
              Univers
            </a>
            <a href="/mariage" className="transition-opacity hover:opacity-60">
              Mariage
            </a>
            <Link to="/univers/professionnel" className="transition-opacity hover:opacity-60">
              Professionnel
            </Link>
          </nav>
          <a
            href="/pro"
            className="border border-ink bg-ink px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#242422]"
          >
            Atelier professionnel
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-12 sm:px-8 sm:py-16">
        <p className="index-tag mb-3">[ESPACES]</p>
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
          <Link to="/control" className="border border-line px-5 py-3 text-xs font-semibold uppercase tracking-widest">État du système</Link>
        </div>
        <div className="mt-12">
          <MySpaces />
        </div>
      </main>
    </div>
  );
}
