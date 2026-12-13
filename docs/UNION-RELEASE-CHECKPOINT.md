# UNION RELEASE — checkpoint 13 décembre 2026
Decision: NO GO production; keep draft PR #1 and preview branch. Not a new feature module.
Evidence: application CI 49053802302 succeeded for 1ffcfec; SQL restore 49051032133 passed; real local Auth + publish API 49051851539 passed; browser job 49053802307 failed before executing tests because ubuntu-latest became 26.04. Pin browser runner to 24.04; new run pending.
Dependencies: audit 49053802302 reports four high findings in runtime tree: react-router, react-router-dom, vite, ws; full tree 19 (8 moderate, 10 high, 1 critical cross-spawn). Runtime tree contains build tooling too; findings are not confirmed deployed exploits. New isolated candidate workflow generates compatible lockfile patch via npm audit fix --package-lock-only --ignore-scripts, no --force, no commit/push, tests build and core invariants, rejects unresolved high/critical. Review patch before applying; major upgrades may still be needed.
Account boundary: remount route providers/toasts on account ID change without remounting BrowserRouter; stale initial session cannot override an observed Auth event. Browser API requests no-store and non-JSON responses fail closed. These changes do not replace RLS or server verification; authenticated browser recipe still needed.
Release order:
1. Green candidate build, public Chromium and security audit; review and commit dependency patch.
2. Run two real test accounts in isolated hosted environment; verify sign-in/out, draft, search, booking, agenda, relation, publish/withdraw and denial to outsider.
3. Validate complete backup/restore including Auth and Storage, hosted media isolation, one transactional admission boundary, verified invites, server flags and rollback.
4. Only then consider scoped pilot activation, with owner consent and explicit deployment approval. Keep production script blocked. No new paid service, hosted changes or deployment.
