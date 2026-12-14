import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import supabase, { isSupabaseConfigured } from '../lib/supabase';

interface AuthValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mode démonstration : aucune session possible, l'interface reste utilisable.
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let active=true, observed=false;
    const apply=(next:Session|null)=>{
      if(!active)return;
      setSession(next);
      setUser(next?.user??null);
      setLoading(false);
    };
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
      observed=true;
      apply(next);
    });
    supabase.auth.getSession().then(({data,error})=>{
      if(!observed)apply(error?null:data.session);
    }).catch(()=>{if(!observed)apply(null)});
    return ()=>{active=false;subscription.unsubscribe()};
  }, []);

  const signOut = async () => {
    const {error}=await supabase.auth.signOut();
    if(error)throw error;
    setUser(null);
    setSession(null);
  };

  return <AuthContext.Provider value={{ user, session, loading, signOut }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
