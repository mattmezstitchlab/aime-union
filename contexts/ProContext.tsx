import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiGet, apiSend } from '../lib/api';
import type { ProviderMission, ProviderProfile } from '../lib/pro';

interface ProviderPayload {
  profile: ProviderProfile | null;
  memberships: { id: number; wedding_id: number; role: string; status: string; provider_category: string | null }[];
  weddings: { id: number; slug: string; title: string; wedding_date: string; venue: string; city: string; published: boolean }[];
  missions: ProviderMission[];
  requests: { id: number; wedding_id: number; name: string; email: string; company: string | null; provider_category: string | null; role: string; invite_token: string; created_at: string }[];
  documents: { id: number; wedding_id: number; title: string; kind: string; url: string | null; visibility: string; created_at: string }[];
  messages: { id: number; wedding_id: number; body: string; author_user_id: string; created_at: string }[];
  schedule: { id: number; wedding_id: number; start_time: string; end_time: string | null; title: string; location: string | null; category: string | null; sort_order: number }[];
}

export interface EcosystemPayload {
  identity: { id: number; display_name: string; headline: string | null; city: string | null; bio: string | null } | null;
  organizations: { id: number; name: string; kind: string; universe: string; city: string | null }[];
  activities: { id: number; kind: string; title: string; summary: string | null; universe: string; is_primary: boolean }[];
  workspaces: {
    id: number;
    slug: string;
    title: string;
    universe: string;
    published: boolean;
    instruments: string[];
    vocabulary: Record<string, string>;
    branding: Record<string, unknown>;
  }[];
  relations: {
    id: number;
    from_type: string;
    from_id: number;
    to_type: string;
    to_id: number;
    relation: string;
    status: string;
  }[];
  publications: {
    id: number;
    workspace_id: number;
    slug: string;
    kind: string;
    title: string;
    summary: string;
    content: Record<string, unknown>;
    visibility: string;
  }[];
  projects: { id: number; workspace_id: number; title: string; slug: string; universe: string }[];
  agenda: {
    id: number;
    title: string;
    starts_at: string | null;
    ends_at: string | null;
    location: string | null;
    visibility: string;
  }[];
}

interface ProValue {
  data: ProviderPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateMission: (id: number, payload: Record<string, unknown>) => Promise<void>;
  saveProfile: (profile: Record<string, unknown>) => Promise<void>;
  acceptInvite: (token: string) => Promise<{ wedding?: { title: string } }>;
  declineInvite: (token: string) => Promise<void>;
  ecosystem: EcosystemPayload | null;
  refreshEcosystem: () => Promise<void>;
  createWorkspace: (payload: Record<string, unknown>) => Promise<void>;
  updateWorkspace: (id: number, patch: Record<string, unknown>) => Promise<void>;
  saveIdentity: (patch: Record<string, unknown>) => Promise<void>;
  createActivity: (payload: Record<string, unknown>) => Promise<void>;
  savePublication: (payload: Record<string, unknown>) => Promise<void>;
}

const ProContext = createContext<ProValue | null>(null);

export function ProProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProviderPayload | null>(null);
  const [ecosystem, setEcosystem] = useState<EcosystemPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const payload = await apiGet<ProviderPayload>('/api/provider');
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateMission = useCallback(
    async (id: number, payload: Record<string, unknown>) => {
      await apiSend('/api/provider', 'POST', { action: 'mission', id, ...payload });
      await refresh();
    },
    [refresh],
  );

  const saveProfile = useCallback(
    async (profile: Record<string, unknown>) => {
      await apiSend('/api/provider', 'PUT', { profile });
      await refresh();
    },
    [refresh],
  );

  const acceptInvite = useCallback(
    async (token: string) => {
      const result = await apiSend<{ wedding?: { title: string } }>('/api/provider', 'POST', {
        action: 'accept-invite',
        token,
      });
      await refresh();
      return result;
    },
    [refresh],
  );

  const declineInvite = useCallback(
    async (token: string) => {
      await apiSend('/api/provider', 'POST', { action: 'decline-invite', token });
      await refresh();
    },
    [refresh],
  );

  const refreshEcosystem = useCallback(async () => {
    try {
      const payload = await apiGet<EcosystemPayload>('/api/universe');
      setEcosystem(payload);
    } catch {
      setEcosystem(null);
    }
  }, []);

  useEffect(() => {
    refreshEcosystem();
  }, [refreshEcosystem]);

  const createWorkspace = useCallback(
    async (payload: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'workspace', ...payload });
      await refreshEcosystem();
    },
    [refreshEcosystem],
  );

  const updateWorkspace = useCallback(
    async (id: number, patch: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'workspace', id, patch });
      await refreshEcosystem();
    },
    [refreshEcosystem],
  );

  const saveIdentity = useCallback(
    async (patch: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'identity', patch });
      await refreshEcosystem();
    },
    [refreshEcosystem],
  );

  const createActivity = useCallback(
    async (payload: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'activity', ...payload });
      await refreshEcosystem();
    },
    [refreshEcosystem],
  );

  const savePublication = useCallback(
    async (payload: Record<string, unknown>) => {
      await apiSend('/api/universe', 'POST', { action: 'publication', ...payload });
      await refreshEcosystem();
    },
    [refreshEcosystem],
  );

  const value = useMemo<ProValue>(
    () => ({
      data,
      loading,
      error,
      refresh,
      updateMission,
      saveProfile,
      acceptInvite,
      declineInvite,
      ecosystem,
      refreshEcosystem,
      createWorkspace,
      updateWorkspace,
      saveIdentity,
      createActivity,
      savePublication,
    }),
    [
      data,
      loading,
      error,
      refresh,
      updateMission,
      saveProfile,
      acceptInvite,
      declineInvite,
      ecosystem,
      refreshEcosystem,
      createWorkspace,
      updateWorkspace,
      saveIdentity,
      createActivity,
      savePublication,
    ],
  );

  return <ProContext.Provider value={value}>{children}</ProContext.Provider>;
}

export function usePro() {
  const ctx = useContext(ProContext);
  if (!ctx) throw new Error('usePro must be used inside ProProvider');
  return ctx;
}
