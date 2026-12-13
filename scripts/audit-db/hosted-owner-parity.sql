-- Test-only metadata snapshot of hosted owner policies, 2026-12-13.
CREATE OR REPLACE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$
 SELECT coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb)
$$;
GRANT EXECUTE ON FUNCTION auth.jwt() TO authenticated,anon;
DO $$ DECLARE p record; BEGIN
 FOR p IN SELECT tablename,policyname FROM pg_policies WHERE schemaname='public' LOOP
  EXECUTE format('DROP POLICY %I ON public.%I',p.policyname,p.tablename);
 END LOOP;
END $$;
ALTER TABLE public."activities" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."activities" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."activities" TO authenticated;
ALTER TABLE public."agenda_entries" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."agenda_entries" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."agenda_entries" TO authenticated;
ALTER TABLE public."budget_items" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."budget_items" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."budget_items" TO authenticated;
ALTER TABLE public."documents" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."documents" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."documents" TO authenticated;
ALTER TABLE public."faqs" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."faqs" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."faqs" TO authenticated;
ALTER TABLE public."guest_tables" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."guest_tables" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."guest_tables" TO authenticated;
ALTER TABLE public."guests" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."guests" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."guests" TO authenticated;
ALTER TABLE public."identities" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."identities" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."identities" TO authenticated;
ALTER TABLE public."inspirations" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."inspirations" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."inspirations" TO authenticated;
ALTER TABLE public."media" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."media" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."media" TO authenticated;
ALTER TABLE public."members" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."members" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."members" TO authenticated;
ALTER TABLE public."messages" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."messages" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."messages" TO authenticated;
ALTER TABLE public."organizations" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."organizations" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."organizations" TO authenticated;
ALTER TABLE public."projects" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."projects" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."projects" TO authenticated;
ALTER TABLE public."provider_missions" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."provider_missions" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."provider_missions" TO authenticated;
ALTER TABLE public."providers" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."providers" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."providers" TO authenticated;
ALTER TABLE public."publications" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."publications" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."publications" TO authenticated;
ALTER TABLE public."relations" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."relations" FROM PUBLIC,anon,authenticated;
ALTER TABLE public."schedule_items" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."schedule_items" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."schedule_items" TO authenticated;
ALTER TABLE public."sections" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."sections" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."sections" TO authenticated;
ALTER TABLE public."space_invitations" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."space_invitations" FROM PUBLIC,anon,authenticated;
ALTER TABLE public."space_permissions" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."space_permissions" FROM PUBLIC,anon,authenticated;
ALTER TABLE public."tasks" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."tasks" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."tasks" TO authenticated;
ALTER TABLE public."universe_configs" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."universe_configs" FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public."universe_configs" TO authenticated;
ALTER TABLE public."wedding_messages" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."wedding_messages" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."wedding_messages" TO authenticated;
ALTER TABLE public."weddings" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."weddings" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."weddings" TO authenticated;
ALTER TABLE public."workspaces" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."workspaces" FROM PUBLIC,anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."workspaces" TO authenticated;
CREATE POLICY "union_owner_only" ON public."activities" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((user_id = (( SELECT auth.uid() AS uid))::text) AND (((subject_type = 'user'::text) AND (EXISTS ( SELECT 1
   FROM identities p
  WHERE ((p.id = activities.subject_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text))))) OR ((subject_type = 'organization'::text) AND (EXISTS ( SELECT 1
   FROM organizations p
  WHERE ((p.id = activities.subject_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text)))))))));
CREATE POLICY "union_owner_only" ON public."agenda_entries" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (subject_user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((subject_user_id = (( SELECT auth.uid() AS uid))::text) AND ((workspace_id IS NULL) OR (EXISTS ( SELECT 1
   FROM workspaces p
  WHERE ((p.id = agenda_entries.workspace_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text))))) AND ((project_id IS NULL) OR (EXISTS ( SELECT 1
   FROM projects p
  WHERE ((p.id = agenda_entries.project_id) AND (p.workspace_id = agenda_entries.workspace_id))))))));
CREATE POLICY "union_owner_only" ON public."budget_items" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = budget_items.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = budget_items.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."documents" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = documents.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = documents.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND ((owner_member_id IS NULL) OR (EXISTS ( SELECT 1
   FROM members p
  WHERE ((p.id = documents.owner_member_id) AND (p.wedding_id = documents.wedding_id))))))));
CREATE POLICY "union_owner_only" ON public."faqs" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = faqs.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = faqs.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."guest_tables" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = guest_tables.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = guest_tables.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."guests" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = guests.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = guests.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text) AND ((table_id IS NULL) OR (EXISTS ( SELECT 1
   FROM guest_tables p
  WHERE ((p.id = guests.table_id) AND (p.wedding_id = guests.wedding_id))))))));
CREATE POLICY "union_owner_only" ON public."identities" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((user_id = (( SELECT auth.uid() AS uid))::text) AND (lower(COALESCE(email, ''::text)) = lower(COALESCE((( SELECT auth.jwt() AS jwt) ->> 'email'::text), ''::text))))));
CREATE POLICY "union_owner_only" ON public."inspirations" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = inspirations.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = inspirations.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."media" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((user_id = (( SELECT auth.uid() AS uid))::text) AND ((wedding_id IS NULL) OR (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = media.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((user_id = (( SELECT auth.uid() AS uid))::text) AND ((wedding_id IS NULL) OR (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = media.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text))))))));
CREATE POLICY "union_owner_only" ON public."members" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = members.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = members.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text))))));
CREATE POLICY "union_owner_only" ON public."messages" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = messages.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = messages.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."organizations" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (owner_user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (owner_user_id = (( SELECT auth.uid() AS uid))::text)));
CREATE POLICY "union_owner_only" ON public."projects" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM workspaces p
  WHERE ((p.id = projects.workspace_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM workspaces p
  WHERE ((p.id = projects.workspace_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text))))));
CREATE POLICY "union_owner_only" ON public."provider_missions" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = provider_missions.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = provider_missions.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND ((member_id IS NULL) OR (EXISTS ( SELECT 1
   FROM members p
  WHERE ((p.id = provider_missions.member_id) AND (p.wedding_id = provider_missions.wedding_id))))) AND ((schedule_item_id IS NULL) OR (EXISTS ( SELECT 1
   FROM schedule_items p
  WHERE ((p.id = provider_missions.schedule_item_id) AND (p.wedding_id = provider_missions.wedding_id))))))));
CREATE POLICY "union_owner_only" ON public."providers" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (user_id = (( SELECT auth.uid() AS uid))::text)));
CREATE POLICY "union_owner_only" ON public."publications" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM workspaces p
  WHERE ((p.id = publications.workspace_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM workspaces p
  WHERE ((p.id = publications.workspace_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text)))) AND ((project_id IS NULL) OR (EXISTS ( SELECT 1
   FROM projects p
  WHERE ((p.id = publications.project_id) AND (p.workspace_id = publications.workspace_id))))))));
CREATE POLICY "union_owner_only" ON public."schedule_items" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = schedule_items.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = schedule_items.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."sections" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = sections.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = sections.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_owner_only" ON public."tasks" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = tasks.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = tasks.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND (user_id = (( SELECT auth.uid() AS uid))::text))));
CREATE POLICY "union_catalog_authenticated" ON public."universe_configs" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);
CREATE POLICY "union_owner_only" ON public."wedding_messages" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = wedding_messages.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((EXISTS ( SELECT 1
   FROM weddings p
  WHERE ((p.id = wedding_messages.wedding_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text)))) AND ((author_member_id IS NULL) OR (EXISTS ( SELECT 1
   FROM members p
  WHERE ((p.id = wedding_messages.author_member_id) AND (p.wedding_id = wedding_messages.wedding_id))))))));
CREATE POLICY "union_owner_only" ON public."weddings" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (user_id = (( SELECT auth.uid() AS uid))::text)));
CREATE POLICY "union_owner_only" ON public."workspaces" AS PERMISSIVE FOR ALL TO "authenticated" USING (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND (owner_user_id = (( SELECT auth.uid() AS uid))::text))) WITH CHECK (((COALESCE((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text), 'false'::text) = 'false'::text) AND ((owner_user_id = (( SELECT auth.uid() AS uid))::text) AND ((identity_id IS NULL) OR (EXISTS ( SELECT 1
   FROM identities p
  WHERE ((p.id = workspaces.identity_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text))))) AND ((organization_id IS NULL) OR (EXISTS ( SELECT 1
   FROM organizations p
  WHERE ((p.id = workspaces.organization_id) AND (p.owner_user_id = (( SELECT auth.uid() AS uid))::text))))) AND ((activity_id IS NULL) OR (EXISTS ( SELECT 1
   FROM activities p
  WHERE ((p.id = workspaces.activity_id) AND (p.user_id = (( SELECT auth.uid() AS uid))::text))))))));
GRANT USAGE ON SCHEMA public TO authenticated,anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
