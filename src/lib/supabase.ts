import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {publicAuthConfig} from '../../api/_auth-config.js';

// Public configuration is supplied by the deployment, not by a user or a sample account.
export let SUPABASE_URL='';
export let SUPABASE_ANON_KEY='';
export let isSupabaseConfigured=false;
const NOT_CONFIGURED={message:'Service de connexion indisponible. Réessayez après rétablissement du service.'};

function createFallbackClient(): SupabaseClient {
  const chainable: any = () => chainable;
  chainable.select = () => chainable;
  chainable.insert = () => chainable;
  chainable.update = () => chainable;
  chainable.delete = () => chainable;
  chainable.eq = () => chainable;
  chainable.order = () => chainable;
  chainable.limit = () => chainable;
  chainable.range = () => chainable;
  chainable.single = () => chainable;
  chainable.then = (resolve: any) => resolve({ data: null, error: NOT_CONFIGURED });

  const auth: any = {
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: NOT_CONFIGURED }),
    signUp: async () => ({ data: { user: null, session: null }, error: NOT_CONFIGURED }),
    signInWithOAuth: async () => ({ data: { provider: 'google', url: null }, error: NOT_CONFIGURED }),
    resetPasswordForEmail: async () => ({ data: {}, error: NOT_CONFIGURED }),
    signOut: async () => ({ error: null }),
    setSession: async () => ({ data: { session: null, user: null }, error: NOT_CONFIGURED }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => undefined } },
      error: null,
    }),
  };

  const storage: any = {
    from: () => ({
      upload: async () => ({ data: null, error: NOT_CONFIGURED }),
      getPublicUrl: () => ({ data: { publicUrl: '' } }),
    }),
  };

  return { auth, storage, from: chainable, channel: () => ({ on: () => undefined, subscribe: () => undefined }), removeChannel: () => undefined } as unknown as SupabaseClient;
}

let supabase:SupabaseClient=createFallbackClient();
export async function initializeSupabase(){
 if(isSupabaseConfigured)return;
 let config:ReturnType<typeof publicAuthConfig>=null;
 try{
  const response=await fetch('/api/universe?action=auth-config',{cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(6000)});
  if(response.ok&&response.headers.get('content-type')?.includes('application/json')){
   const raw=await response.json();config=publicAuthConfig(raw?.url,raw?.key);
  }
  // An explicit server-side 503 means authentication has not been configured.
  if(response.status===503)return;
 }catch{/* Local Vite may not expose server routes. */}
 if(!config)config=publicAuthConfig(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY);
 if(!config)return;
 try{
  const client=createClient(config.url,config.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  SUPABASE_URL=config.url;SUPABASE_ANON_KEY=config.key;supabase=client;isSupabaseConfigured=true;
 }catch{/* Fail closed. Never substitute a different project or a fake session. */}
}
export {supabase as default};
