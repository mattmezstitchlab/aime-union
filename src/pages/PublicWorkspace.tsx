import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet } from '../lib/api';
import PortableRequest from '../components/PortableRequest';
import UniversalSite, { type UniversalBlock } from '../components/UniversalSite';
import { ErrorState, Spinner } from '../components/ui';

interface PublicWorkspace {
  workspace: {
    slug: string;
    title: string;
    universe: string;
    branding: { accent?: string };
    vocabulary: Record<string, string>;
  };
  identity: { display_name?: string; headline?: string; bio?: string; city?: string } | null;
  organization: { name?: string; bio?: string; city?: string } | null;
  publications: {
    id: number;
    title: string;
    summary: string;
    slug: string;
    content?: { blocks?: UniversalBlock[] };
  }[];
  projects: { id: number; title: string; slug: string; starts_at: string | null }[];
  agenda: { id: number; title: string; starts_at: string | null; location: string | null }[];
}

export default function PublicWorkspace() {
  const { slug = '' } = useParams();
  const [data, setData] = useState<PublicWorkspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        setData(null);
        const payload = await apiGet<PublicWorkspace>(`/api/universe?workspace=${encodeURIComponent(slug)}`);
        if (active) setData(payload);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Espace introuvable.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <Spinner label="Chargement…" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="grid min-h-screen place-items-center bg-white p-6">
        <div className="w-full max-w-md">
          <ErrorState message={error || 'Espace introuvable.'} />
        </div>
      </div>
    );
  }

  const blocks: UniversalBlock[] = [];
  data.publications.forEach((publication) => {
    (publication.content?.blocks || []).forEach((block) => blocks.push(block));
  });
  if (data.agenda.length > 0) {
    blocks.push({
      type: 'agenda',
      title: 'Agenda',
      items: data.agenda.map((entry) => ({
        title: entry.title,
        meta: entry.starts_at ? new Date(entry.starts_at).toLocaleDateString('fr-FR') : '',
      })),
    });
  }
  if (blocks.length === 0) {
    blocks.push({
      type: 'hero',
      eyebrow: data.workspace.universe,
      title: data.workspace.title,
      subtitle: data.identity?.headline || data.organization?.bio || '',
    });
  }

  return (
    <UniversalSite
      title={data.workspace.title}
      subtitle={data.identity?.headline}
      identity={data.identity}
      organization={data.organization}
      branding={data.workspace.branding}
      blocks={blocks}
      vocabulary={data.workspace.vocabulary}
      publications={data.publications}
      afterContent={['professionnel','portefeuille'].includes(data.workspace.universe)?<PortableRequest key={data.workspace.slug} slug={data.workspace.slug}/>:undefined}
    />
  );
}
