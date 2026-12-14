-- Disposable candidate only. Do not apply to a hosted database without review.
-- The private relation lab has already been created. Only the verified application server
-- may invoke this public RPC; it is SECURITY INVOKER and not granted to client roles.
GRANT USAGE ON SCHEMA union_relation_lab TO service_role;
GRANT SELECT,INSERT,UPDATE ON union_relation_lab.share TO service_role;
GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA union_relation_lab TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA union_relation_lab TO service_role;
CREATE FUNCTION public.union_relation_pilot(p_actor text,p_verified_email text,p_command jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE sid bigint; v integer;
BEGIN
 IF p_actor IS NULL OR p_actor='' OR p_command IS NULL OR jsonb_typeof(p_command)<>'object' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 CASE p_command->>'action'
 WHEN 'relation-list' THEN RETURN jsonb_build_object('items',union_relation_lab.my_shared(p_actor));
 WHEN 'relation-issue' THEN
  sid:=union_relation_lab.issue(p_actor,(p_command->>'workspace_id')::integer,(p_command->>'intake_id')::integer,p_command->>'email',p_command->>'token',now()+interval '7 days',p_command->>'title',p_command->>'update',(p_command->>'due')::date);
  RETURN jsonb_build_object('id',sid);
 WHEN 'relation-accept' THEN
  sid:=union_relation_lab.accept(p_actor,p_verified_email,p_command->>'token');
  RETURN jsonb_build_object('id',sid);
 WHEN 'relation-update' THEN
  v:=union_relation_lab.update_shared(p_actor,(p_command->>'id')::bigint,(p_command->>'version')::integer,p_command->>'title',p_command->>'update',(p_command->>'due')::date);
  RETURN jsonb_build_object('version',v);
 WHEN 'relation-ack' THEN
  PERFORM union_relation_lab.acknowledge(p_actor,(p_command->>'id')::bigint,(p_command->>'version')::integer);
  RETURN jsonb_build_object('ok',true);
 WHEN 'relation-revoke' THEN
  PERFORM union_relation_lab.revoke(p_actor,(p_command->>'id')::bigint);
  RETURN jsonb_build_object('ok',true);
 ELSE RAISE EXCEPTION 'Invalid command' USING ERRCODE='22023';
 END CASE;
END $fn$;
REVOKE ALL ON FUNCTION public.union_relation_pilot(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.union_relation_pilot(text,text,jsonb) TO service_role;
NOTIFY pgrst,'reload schema';
DO $fn$ BEGIN
 IF has_function_privilege('anon','public.union_relation_pilot(text,text,jsonb)','EXECUTE') OR has_function_privilege('authenticated','public.union_relation_pilot(text,text,jsonb)','EXECUTE') OR NOT has_function_privilege('service_role','public.union_relation_pilot(text,text,jsonb)','EXECUTE') THEN RAISE EXCEPTION 'Unsafe relation RPC grants'; END IF;
END $fn$;
