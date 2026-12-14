import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import {initializeSupabase} from './lib/supabase';
const root=createRoot(document.getElementById('root')!);
root.render(<main className="grid min-h-screen place-items-center"><p role="status" className="text-sm text-muted">Ouverture d’UNION…</p></main>);
async function start(){
 await initializeSupabase();
 const {default:App}=await import('./App');
 root.render(<StrictMode><App/></StrictMode>);
}
void start().catch(()=>root.render(<main className="grid min-h-screen place-items-center p-6"><div><p role="alert">Impossible d’ouvrir UNION.</p><button className="mt-4 underline" onClick={()=>location.reload()}>Réessayer</button></div></main>));
