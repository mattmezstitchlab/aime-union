import {professionBlocks} from '../../api/_profession-config.js';
import { Link, useParams } from 'react-router-dom';
import { useSpaces } from '../contexts/SpacesContext';
import UniversalSite, { type UniversalBlock } from '../components/UniversalSite';
import { ErrorState, Spinner } from '../components/ui';
import {initialWorkspaceBlocks} from '../../api/_universes.js';

export default function PrivateWorkspacePreview() {
  const { slug = '' } = useParams();
  const { data, loading, error } = useSpaces();
  // Only owned spaces returned by the authenticated, RLS-scoped API.
  const space = data?.workspaces.find((item) => item.slug === slug);

  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner label="Chargement de l’aperçu…" /></div>;
  if (error || !space) return <div className="grid min-h-screen place-items-center p-6"><div className="w-full max-w-md"><ErrorState message={error || 'Aperçu indisponible pour cet espace.'} /><Link to="/espaces" className="mt-4 block text-sm underline">Retour à mes espaces</Link></div></div>;

  const publication = data?.publications.find((item) => item.workspace_id === space.id && item.kind === 'site');
  const content = publication?.content as { blocks?: UniversalBlock[] } | undefined;
  const blocks = Array.isArray(content?.blocks) && content.blocks.length ? content.blocks : professionBlocks(initialWorkspaceBlocks(space.universe,space.title),space.branding,space.universe) as UniversalBlock[];
  return (
    <div>
      <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-3">
        <p className="text-sm font-semibold">Aperçu privé · {publication&&!publication.legacy_seed?'Version enregistrée':'Modèle vierge non enregistré'} · {space.title}</p>
        <Link to="/espaces" className="border border-line px-4 py-2 text-xs font-semibold uppercase">Retour à mes espaces</Link>
      </div>
      <UniversalSite privateMedia causalContext={{workspaceTitle:space.title,audience:'owner',identity:data?.identity}} title={space.title} blocks={blocks} vocabulary={space.vocabulary}
        branding={{ accent: typeof space.branding?.accent === 'string' ? space.branding.accent : undefined, font: typeof space.branding?.font === 'string' ? space.branding.font : undefined }} />
    </div>
  );
}
