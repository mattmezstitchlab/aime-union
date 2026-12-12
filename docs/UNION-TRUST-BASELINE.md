# UNION TRUST — candidate fresh-install repair (preview only)

This commit deliberately repairs historical SQL on the preview branch because 0001 fails before any forward migration can execute. It is a candidate baseline for a new database, NOT a migration plan for an existing hosted database. Do not push this history to production or mark an existing migration applied. Compare actual hosted schema, grants, checksums and policies, plan an additive forward repair and test against a copy first.

Changes: create guest_tables before guests; remove nonexistent user_id references; owner policies use actual owner fields and wedding/workspace ownership; prevent direct member self-promotion; shared documents/messages require an active wedding member; public RSVP and guestbook go through the gated API; private booking offers cannot be read through the public publication policy. SQL isolation fixtures now include outsider, owner, member, anon and public offer checks.

Limitations: PostgreSQL test uses synthetic auth.uid and test grants; does not prove Supabase Auth/PostgREST, hosted schema, Storage, or API collaboration. The strict wedding-owner policies may require further adaptation for verified co-owners and invited users. Direct publication, identity email and invitation grant boundaries still need a full review. No production changes. Do not expose public booking or payments.

Next: independently verify fresh SQL execution and isolation, then design forward migration and test the actual API under distinct accounts. No claim of full security.
