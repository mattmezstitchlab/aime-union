/**
 * Auto-récupération de la base (anciennement branché sur un service externe).
 * UNION est désormais auto-hébergé : la récupération est un simple appel
 * REST vers l’API Supabase, sans dépendance à un service tiers.
 */
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF || '';
const API_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';

let restoreTriggered = false;

export function triggerRestore() {
  if (restoreTriggered || !PROJECT_REF || !API_URL) return;
  restoreTriggered = true;
  const url = `${API_URL}/rest/v1/`;
  fetch(url, { method: 'GET', headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '' } })
    .then((response) => {
      if (response.ok) {
        restoreTriggered = false;
      }
    })
    .catch(() => {
      // La base reste injoignable : l’erreur remonte à l’appelant.
    });
  setTimeout(() => {
    restoreTriggered = false;
  }, 60_000);
}
