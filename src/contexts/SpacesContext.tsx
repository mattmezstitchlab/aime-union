import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {useLocation} from 'react-router-dom';
import {rememberHeroPreference} from '../lib/heroPreference';
import {DATA_CHANGED} from '../lib/capsuleEvents';
import { apiGet, apiSend } from '../lib/api';
import {useAuth} from './AuthContext';

export interface Space {
  id: number;
  slug: string;
  title: string;
  universe: string;
  published: boolean;
  status: string;
  instruments: string[];
  vocabulary: Record<string, string>;
  vocabulary_overrides?: Record<string,string>;
  branding: Record<string, unknown>;
  activity_id: number | null;
  organization_id: number | null;
}

export interface PersonalAgendaEntry {
  id: number;
  workspace_id: number | null;
  project_id: number | null;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  location: string | null;
  visibility: string;
  source: string;
  source_id?: number | null;
}
export interface SpacesPayload {
  agenda?: PersonalAgendaEntry[];
  agendaError?: string | null;
  identity: { id: number; display_name: string; headline: string | null; city: string | null; bio: string | null } | null;
  workspaces: Space[];
  joinedWorkspaces: Space[];
  organizations: { id: number; name: string; kind: string; universe: string; city: string | null }[];
  activities: { id: number; kind: string; title: string; summary: string | null; universe: string; is_primary: boolean }[];
  relations: { id: number; relation: string; status: string; from_type: string; to_type: string }[];
  pendingRelations: { id: number; relation: string; from_type: string; from_id: number }[];
  invitations: { id: number; workspace_id: number; email: string; scope: string; status: string; expires_at: string|null }[];
  publications: {
    id: number;
    workspace_id: number;
    title: string;
    slug: string;
    kind: string;
    content: Record<string, unknown>;
    visibility: string;
    legacy_seed?: boolean;
  }[];
  projects: { id: number; workspace_id: number; title: string; slug: string; universe: string }[];
}

interface SpacesValue {
  data: SpacesPayload | null;
  loading: boolean;
  error: string | null;
  syncedAt: number | null;
  activeSpace: Space | null;
  setActiveSpace: (id: number) => void;
  refresh: () => Promise<void>;
  createSpace: (payload: Record<string, unknown>) => Promise<Space>;
  updateSpace: (id: number, patch: Record<string, unknown>) => Promise<void>;
  invite: (payload: Record<string, unknown>) => Promise<{ url: string; token: string }>;
  savePublication: (payload: Record<string, unknown>) => Promise<void>;
}

const SpacesContext = createContext<SpacesValue | null>(null);
const STORAGE_KEY = 'union.active-space';

export function SpacesProvider({ children }: { children: ReactNode }) {
  const {user,loading:authLoading}=useAuth();
  const accountId=user?.id;
  const location=useLocation();
  const requestedId=Number(new URLSearchParams(location.search).get('space'))||null;
  const [data, setData] = useState<SpacesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncedAt,setSyncedAt]=useState<number|null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const refreshSeq=useRef(0);

  const refresh = useCallback(async () => {
    const seq=++refreshSeq.current;
    if(!accountId){setData(null);setActiveId(null);setError(null);setSyncedAt(null);setLoading(authLoading);return;}
    try {
      setError(null);
      const payload = await apiGet<SpacesPayload>('/api/universe');
      if(seq!==refreshSeq.current)return;
      setData(payload);
      setSyncedAt(Date.now());
      const requested = Number(new URLSearchParams(window.location.search).get('space')) || null;
      const stored = Number(window.localStorage.getItem(STORAGE_KEY)) || null;
      const all = [...(payload.workspaces || []), ...(payload.joinedWorkspaces || [])];
      const next =
        requested && all.some(space=>space.id===requested) ? requested : stored && all.some((space) => space.id === stored)
          ? stored
          : all.length
            ? all[0].id
            : null;
      setActiveId(next);
      if (next) window.localStorage.setItem(STORAGE_KEY, String(next));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      if(seq!==refreshSeq.current)return;
      setData(null);setActiveId(null);
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      if(seq===refreshSeq.current)setLoading(false);
    }
  }, [accountId,authLoading]);

  useEffect(() => {
    void refresh();
    return ()=>{refreshSeq.current++};
  }, [refresh]);

  useEffect(()=>{const changed=()=>{void refresh()};window.addEventListener(DATA_CHANGED,changed);return()=>window.removeEventListener(DATA_CHANGED,changed)},[refresh]);

  const setActiveSpace = useCallback((id: number) => {
    setActiveId(id);
    window.localStorage.setItem(STORAGE_KEY, String(id));
  }, []);

  const createSpace = useCallback(
    async (payload: Record<string, unknown>) => {
      const created = await apiSend<Space>('/api/universe', 'POST', { action: 'workspace', ...payload });
      await refresh();
      if (created?.id) setActiveSpace(created.id);
      return created;
    },
    [refresh, setActiveSpace],
  );

  const updateSpace = useCallback(
    async (id: number, patch: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'workspace', id, patch });
      await refresh();
    },
    [refresh],
  );

  const invite = useCallback(
    async (payload: Record<string, unknown>) => {
      const result = await apiSend<{ url: string; token: string }>('/api/universe', 'POST', {
        action: 'invite',
        ...payload,
      });
      await refresh();
      return result;
    },
    [refresh],
  );

  const savePublication = useCallback(
    async (payload: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'publication', ...payload });
      await refresh();
    },
    [refresh],
  );

  const allSpaces = useMemo(
    () => [...(data?.workspaces || []), ...(data?.joinedWorkspaces || [])],
    [data],
  );
  const activeSpace = useMemo(
    () => allSpaces.find((space) => space.id === requestedId) || allSpaces.find((space) => space.id === activeId) || allSpaces[0] || null,
    [allSpaces, activeId, requestedId],
  );

  useEffect(()=>{if(requestedId&&allSpaces.some(s=>s.id===requestedId))setActiveSpace(requestedId)},[requestedId,allSpaces,setActiveSpace]);
  useEffect(()=>{if(accountId&&data)rememberHeroPreference(accountId,activeSpace)},[accountId,data,activeSpace]);

  const value = useMemo<SpacesValue>(
    () => ({
      data,
      loading,
      error,
      syncedAt,
      activeSpace,
      setActiveSpace,
      refresh,
      createSpace,
      updateSpace,
      invite,
      savePublication,
    }),
    [data, loading, error, syncedAt, activeSpace, setActiveSpace, refresh, createSpace, updateSpace, invite, savePublication],
  );

  return <SpacesContext.Provider value={value}>{children}</SpacesContext.Provider>;
}

export function useSpaces() {
  const ctx = useContext(SpacesContext);
  if (!ctx) throw new Error('useSpaces must be used inside SpacesProvider');
  return ctx;
}
