import { useEffect, useState } from 'react';
import { Images } from 'lucide-react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import PrivateMediaImage from './PrivateMediaImage';
import { Button, Modal, Spinner } from './ui';

type Media = { id: number; file_name: string; mime_type: string };
const PAGE_SIZE = 8;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

// Personal, private media catalogue. Fetch metadata only, using existing RLS.
// Reuse the canonical media reference; do not copy, publish or transfer files.
export default function MediaLibraryPicker({ onSelect }: { onSelect: (url: string) => void }) {
  const { user, session } = useAuth();
  const userId = user?.id;
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [state, setState] = useState<{ owner: string; page: number; items: Media[]; more: boolean; error?: string } | null>(null);
  const current = state?.owner === userId && state?.page === page ? state : null;

  useEffect(() => {
    if (!open || !userId || !session) return;
    let active = true;
    const load = async () => {
      try {
        const { data, error } = await supabase.from('media')
          .select('id,file_name,mime_type')
          .eq('user_id', userId)
          .in('mime_type', IMAGE_TYPES)
          .order('id', { ascending: false })
          .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
        if (!active) return;
        if (error) throw error;
        const rows = (data || []) as Media[];
        setState({ owner: userId, page, items: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE });
      } catch {
        if (active) setState({ owner: userId, page, items: [], more: false, error: 'Impossible de charger votre bibliothèque.' });
      }
    };
    void load();
    return () => { active = false; };
  }, [open, page, userId, session]);

  const close = () => { setOpen(false); setState(null); };
  return (
    <>
      <Button type="button" size="sm" variant="outline" disabled={!userId || !session} icon={<Images size={13} />} onClick={() => { setPage(0); setState(null); setOpen(true); }}>
        Bibliothèque
      </Button>
      <Modal open={open && Boolean(userId && session)} onClose={close} title="Mes images" width="max-w-3xl">
        <p className="mb-4 text-sm text-muted">Réutilisez une image de votre compte dans cet espace, sans créer de copie. Les images restent privées.</p>
        {!current ? <Spinner label="Chargement des images…" /> : current.error ? (
          <p role="alert" className="text-sm">{current.error}</p>
        ) : current.items.length === 0 ? (
          <p className="border border-line p-6 text-sm text-muted">Aucune image disponible. Importez d’abord une image dans l’éditeur.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {current.items.map(item => {
              const url = '/api/media?id=' + item.id;
              return <button key={item.id} type="button" className="min-w-0 border border-line p-2 text-left hover:border-ink focus-visible:outline focus-visible:outline-2" onClick={() => { onSelect(url); close(); }}>
                <PrivateMediaImage src={url} alt={item.file_name} className="aspect-square w-full bg-sand object-cover" />
                <span className="mt-2 block truncate text-xs" title={item.file_name}>{item.file_name}</span>
              </button>;
            })}
          </div>
        )}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <Button type="button" size="sm" variant="outline" disabled={page === 0 || !current} onClick={() => { setState(null); setPage(p => p - 1); }}>Précédent</Button>
          <span className="text-xs text-muted">Page {page + 1}</span>
          <Button type="button" size="sm" variant="outline" disabled={!current?.more} onClick={() => { setState(null); setPage(p => p + 1); }}>Suivant</Button>
        </div>
      </Modal>
    </>
  );
}
