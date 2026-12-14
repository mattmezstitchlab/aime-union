# Hosted release checks — 13 December 2026
- Owner reported hosted login, three existing spaces, edit and persistence working.
- Hosted SQL read-only role simulation: owner sees 3 workspaces, 3 publications, 1 identity; unrelated simulated authenticated identity sees 0 workspaces, publications, agenda entries, identities. This is not a two-account HTTP/browser recipe.
- 27 public tables RLS enabled, no anon SELECT. Administrative event-trigger function execution revoked from PUBLIC, anon and authenticated; ensure_rls remains enabled; advisor warnings cleared except leaked-password protection and intentionally closed collaboration tables.
- Storage has no buckets. Upload candidate uses existing private media table, no automatic public URL. Unit tests added; actual hosted upload and read not yet verified. No storage migration.
- Backup branch protects code only. Full hosted Auth/database/storage restoration and public publication remain unvalidated. Production gate unchanged.
