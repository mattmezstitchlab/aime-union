import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {useAuth} from './AuthContext';
import { apiGet, apiSend, ApiError } from '../lib/api';
import type { Section, StudioBundle, Wedding } from '../lib/types';

interface StudioValue {
  bundle: StudioBundle | null;
  wedding: Wedding | null;
  needsWedding: boolean;
  createWedding: (data: Record<string,unknown>) => Promise<void>;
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
  const {user}=useAuth();
  const storageKey=user?.id?STORAGE_KEY+':'+user.id:null;
  const sequence=useRef(0);
  const [bundle, setBundle] = useState<StudioBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsWedding,setNeedsWedding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const request=++sequence.current;
    if(!storageKey){setBundle(null);setNeedsWedding(false);setLoading(false);return;}
    try {
      setError(null);
      const stored = window.localStorage.getItem(storageKey);
      const query = stored ? `?wedding=${encodeURIComponent(stored)}` : '';
      const data = await apiGet<StudioBundle | {wedding:null;needsWedding:true}>(`/api/studio${query}`);
      if(request!==sequence.current)return;
      if (data.wedding === null) {setBundle(null);setNeedsWedding(true);window.localStorage.removeItem(storageKey);return;}
      setNeedsWedding(false);
      setBundle(data as StudioBundle);
      if (data.wedding.slug) window.localStorage.setItem(storageKey, data.wedding.slug);
    } catch (err) {
      if(request!==sequence.current)return;
      setBundle(null);setNeedsWedding(false);
      if(err instanceof ApiError&&err.status===404){window.localStorage.removeItem(storageKey);setError('Dossier introuvable. Actualisez pour sélectionner un dossier disponible.');}else setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      if(request===sequence.current)setLoading(false);
    }
  }, [storageKey]);

  useEffect(() => {
    setBundle(null);setNeedsWedding(false);setLoading(true);void refresh();
    return ()=>{sequence.current++};
  }, [refresh]);

  const createWedding = useCallback(async (data:Record<string,unknown>)=>{
    if(!storageKey)throw Error('Connexion requise.');
    const created = await apiSend<{wedding:Wedding}>('/api/studio','POST',{resource:'wedding',action:'new',current:data});
    window.localStorage.setItem(storageKey,created.wedding.slug);
    await refresh();
  },[refresh,storageKey]);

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
      needsWedding,
      createWedding,
      loading,
      error,
      refresh,
      saveWedding,
      saveSection,
      createResource,
      updateResource,
      deleteResource,
    }),
    [bundle, needsWedding, createWedding, loading, error, refresh, saveWedding, saveSection, createResource, updateResource, deleteResource],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
