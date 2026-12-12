import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiGet, apiSend } from '../lib/api';
import type { Section, StudioBundle, Wedding } from '../lib/types';

interface StudioValue {
  bundle: StudioBundle | null;
  wedding: Wedding | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  saveWedding: (patch: Partial<Wedding>) => Promise<void>;
  saveSection: (section: Section) => Promise<void>;
  createResource: <K extends keyof StudioBundle>(resource: K, data: Record<string, unknown>) => Promise<void>;
  updateResource: <K extends keyof StudioBundle>(
    resource: K,
    id: number,
    data: Record<string, unknown>,
  ) => Promise<void>;
  deleteResource: (resource: keyof StudioBundle, id: number) => Promise<void>;
}

const StudioContext = createContext<StudioValue | null>(null);

const STORAGE_KEY = 'union.active-wedding';

export function StudioProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<StudioBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const stored = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
      const query = stored ? `?wedding=${encodeURIComponent(stored)}` : '';
      const data = await apiGet<StudioBundle>(`/api/studio${query}`);
      setBundle(data);
      if (data?.wedding?.slug) window.localStorage.setItem(STORAGE_KEY, data.wedding.slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveWedding = useCallback(
    async (patch: Partial<Wedding>) => {
      if (!bundle?.wedding) return;
      await apiSend('/api/studio', 'PUT', {
        resource: 'wedding',
        id: bundle.wedding.id,
        weddingId: bundle.wedding.id,
        data: patch,
      });
      await refresh();
    },
    [bundle, refresh],
  );

  const saveSection = useCallback(
    async (section: Section) => {
      await apiSend('/api/studio', 'PUT', {
        resource: 'sections',
        id: section.id,
        weddingId: bundle?.wedding?.id,
        data: {
          label: section.label,
          enabled: section.enabled,
          sort_order: section.sort_order,
          content: section.content,
        },
      });
      await refresh();
    },
    [bundle, refresh],
  );

  const createResource = useCallback(
    async (resource: keyof StudioBundle, data: Record<string, unknown>) => {
      await apiSend('/api/studio', 'POST', { resource, data, weddingId: bundle?.wedding?.id });
      await refresh();
    },
    [bundle, refresh],
  );

  const updateResource = useCallback(
    async (resource: keyof StudioBundle, id: number, data: Record<string, unknown>) => {
      await apiSend('/api/studio', 'PUT', { resource, id, data, weddingId: bundle?.wedding?.id });
      await refresh();
    },
    [bundle, refresh],
  );

  const deleteResource = useCallback(
    async (resource: keyof StudioBundle, id: number) => {
      await apiSend('/api/studio', 'DELETE', { resource, id, weddingId: bundle?.wedding?.id });
      await refresh();
    },
    [bundle, refresh],
  );

  const value = useMemo<StudioValue>(
    () => ({
      bundle,
      wedding: bundle?.wedding ?? null,
      loading,
      error,
      refresh,
      saveWedding,
      saveSection,
      createResource,
      updateResource,
      deleteResource,
    }),
    [bundle, loading, error, refresh, saveWedding, saveSection, createResource, updateResource, deleteResource],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
