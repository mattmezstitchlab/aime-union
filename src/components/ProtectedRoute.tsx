import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <div className="flex flex-col items-center gap-3 text-muted">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-clay" />
          <p className="text-xs uppercase tracking-[0.25em]">Ouverture de l’atelier…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname + location.search + location.hash }} />;
  return <>{children}</>;
}
