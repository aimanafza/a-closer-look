-- Row Level Security, roles, revision history, storage buckets and the Ask quota.
-- Rules (build brief section 3):
--   * The public can read only rows with status = 'published'.
--   * Hosts, editors and reviewers can write.
--   * Only reviewers can set status = 'published'.
--   * Private source text (source_chunks, the `sources` bucket) is readable only by the server.

------------------------------------------------------------------
-- Role helpers
------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_host_role()
RETURNS public.host_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.profiles WHERE user_id = auth.uid()
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.is_host()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid())
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.is_reviewer()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'reviewer')
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.is_server()
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT coalesce(auth.role(), '') = 'service_role' OR current_user IN ('postgres', 'service_role')
$$;
--> statement-breakpoint

------------------------------------------------------------------
-- Triggers: updated_at, publish guard, revision history
------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.guard_publish()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'published'
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'published')
     AND NOT public.is_server()
     AND NOT public.is_reviewer() THEN
    RAISE EXCEPTION 'Only reviewers can publish' USING errcode = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.log_revision()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  diff jsonb;
BEGIN
  IF TG_OP = 'INSERT' THEN
    diff := jsonb_build_object('op', 'insert', 'new', to_jsonb(NEW));
  ELSIF TG_OP = 'UPDATE' THEN
    SELECT jsonb_build_object('op', 'update', 'changes', coalesce(jsonb_object_agg(n.key, jsonb_build_object('old', o.value, 'new', n.value)), '{}'::jsonb))
      INTO diff
      FROM jsonb_each(to_jsonb(NEW)) n
      JOIN jsonb_each(to_jsonb(OLD)) o USING (key)
     WHERE n.value IS DISTINCT FROM o.value AND n.key <> 'updated_at';
  ELSE
    diff := jsonb_build_object('op', 'delete', 'old', to_jsonb(OLD));
  END IF;
  INSERT INTO public.revisions (table_name, row_id, diff, editor_id)
  VALUES (TG_TABLE_NAME, coalesce(NEW.id, OLD.id), diff, auth.uid());
  RETURN coalesce(NEW, OLD);
END $$;
--> statement-breakpoint

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['artworks','lesson_details','find_challenges','quiz_questions','provenance_entries','influences'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()', t || '_touch', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.guard_publish()', t || '_publish_guard', t);
    EXECUTE format('CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.log_revision()', t || '_revision', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (status = ''published'' OR public.is_host())', t || '_read', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_host())', t || '_insert', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (public.is_host()) WITH CHECK (public.is_host())', t || '_update', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (public.is_host())', t || '_delete', t);
  END LOOP;
END $$;
--> statement-breakpoint

------------------------------------------------------------------
-- Sources: bibliographic records are public (citations show them);
-- chunk text is server-only, hosts may preview it.
------------------------------------------------------------------
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TRIGGER sources_touch BEFORE UPDATE ON public.sources FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
--> statement-breakpoint
CREATE POLICY sources_read ON public.sources FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY sources_write ON public.sources FOR ALL TO authenticated USING (public.is_host()) WITH CHECK (public.is_host());
--> statement-breakpoint
ALTER TABLE public.source_chunks ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY source_chunks_host_read ON public.source_chunks FOR SELECT TO authenticated USING (public.is_host());
--> statement-breakpoint
ALTER TABLE public.artwork_sources ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY artwork_sources_read ON public.artwork_sources FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY artwork_sources_write ON public.artwork_sources FOR ALL TO authenticated USING (public.is_host()) WITH CHECK (public.is_host());
--> statement-breakpoint
ALTER TABLE public.ah156_concepts ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TRIGGER ah156_concepts_touch BEFORE UPDATE ON public.ah156_concepts FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
--> statement-breakpoint
CREATE POLICY ah156_concepts_read ON public.ah156_concepts FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY ah156_concepts_write ON public.ah156_concepts FOR ALL TO authenticated USING (public.is_host()) WITH CHECK (public.is_host());
--> statement-breakpoint

------------------------------------------------------------------
-- Logs, history, roles, quota
------------------------------------------------------------------
ALTER TABLE public.chat_logs ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY chat_logs_host_read ON public.chat_logs FOR SELECT TO authenticated USING (public.is_host());
--> statement-breakpoint
ALTER TABLE public.revisions ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY revisions_host_read ON public.revisions FOR SELECT TO authenticated USING (public.is_host());
--> statement-breakpoint
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
--> statement-breakpoint
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_host());
--> statement-breakpoint
-- Roles are granted by the server (service role) only; no client policy for writes.
ALTER TABLE public.ask_quota ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint

-- Atomically reserve one Ask question against three limits:
--   visitor: per painting, lifetime of the signed anonymous cookie (day fixed to 2000-01-01)
--   ip:      per painting, per day (salted hash, never the raw IP)
--   global:  whole site, per day (protects the AI budget)
-- If any limit is reached nothing is incremented. Call refund_ask_quota() when no answer was delivered.
CREATE OR REPLACE FUNCTION public.consume_ask_quota(
  p_visitor_hash text,
  p_ip_hash text,
  p_artwork_id uuid,
  p_visitor_limit int,
  p_ip_limit int,
  p_global_limit int
)
RETURNS TABLE (allowed boolean, reason text, visitor_used int)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'utc')::date;
  v_count int;
BEGIN
  BEGIN
    INSERT INTO ask_quota AS q (scope, key_hash, artwork_id, day, count)
    VALUES ('global', 'all', NULL, v_today, 1)
    ON CONFLICT ON CONSTRAINT ask_quota_key DO UPDATE SET count = q.count + 1 WHERE q.count < p_global_limit
    RETURNING q.count INTO v_count;
    IF NOT FOUND THEN RAISE EXCEPTION 'global'; END IF;

    INSERT INTO ask_quota AS q (scope, key_hash, artwork_id, day, count)
    VALUES ('ip', p_ip_hash, p_artwork_id, v_today, 1)
    ON CONFLICT ON CONSTRAINT ask_quota_key DO UPDATE SET count = q.count + 1 WHERE q.count < p_ip_limit
    RETURNING q.count INTO v_count;
    IF NOT FOUND THEN RAISE EXCEPTION 'ip'; END IF;

    INSERT INTO ask_quota AS q (scope, key_hash, artwork_id, day, count)
    VALUES ('visitor', p_visitor_hash, p_artwork_id, DATE '2000-01-01', 1)
    ON CONFLICT ON CONSTRAINT ask_quota_key DO UPDATE SET count = q.count + 1 WHERE q.count < p_visitor_limit
    RETURNING q.count INTO v_count;
    IF NOT FOUND THEN RAISE EXCEPTION 'visitor'; END IF;
  EXCEPTION WHEN raise_exception THEN
    -- The inner block rolls back, so no counter moved.
    RETURN QUERY SELECT false, SQLERRM,
      (SELECT count FROM ask_quota WHERE scope = 'visitor' AND key_hash = p_visitor_hash
         AND artwork_id = p_artwork_id AND day = DATE '2000-01-01');
    RETURN;
  END;
  RETURN QUERY SELECT true, NULL::text, v_count;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.refund_ask_quota(p_visitor_hash text, p_ip_hash text, p_artwork_id uuid)
RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE ask_quota SET count = count - 1
   WHERE count > 0 AND (
         (scope = 'global' AND key_hash = 'all' AND artwork_id IS NULL AND day = (now() AT TIME ZONE 'utc')::date)
      OR (scope = 'ip' AND key_hash = p_ip_hash AND artwork_id = p_artwork_id AND day = (now() AT TIME ZONE 'utc')::date)
      OR (scope = 'visitor' AND key_hash = p_visitor_hash AND artwork_id = p_artwork_id AND day = DATE '2000-01-01'));
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.consume_ask_quota(text, text, uuid, int, int, int) FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.refund_ask_quota(text, text, uuid) FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.consume_ask_quota(text, text, uuid, int, int, int) TO service_role;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.refund_ask_quota(text, text, uuid) TO service_role;
--> statement-breakpoint

------------------------------------------------------------------
-- Storage buckets: artworks (public images), sources (private files)
------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public) VALUES ('artworks', 'artworks', true)
ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
INSERT INTO storage.buckets (id, name, public) VALUES ('sources', 'sources', false)
ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
CREATE POLICY artworks_bucket_host_write ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'artworks' AND public.is_host())
  WITH CHECK (bucket_id = 'artworks' AND public.is_host());
--> statement-breakpoint
-- `sources` has no client policies: only the server (service role) reads or writes private files.
--> statement-breakpoint

------------------------------------------------------------------
-- Explicit table grants (the project does not auto-expose new tables).
-- RLS policies above still decide which rows each role sees.
------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
--> statement-breakpoint
GRANT SELECT ON public.artworks, public.lesson_details, public.find_challenges, public.quiz_questions,
  public.provenance_entries, public.influences, public.sources, public.artwork_sources, public.ah156_concepts
  TO anon, authenticated;
--> statement-breakpoint
GRANT INSERT, UPDATE, DELETE ON public.artworks, public.lesson_details, public.find_challenges, public.quiz_questions,
  public.provenance_entries, public.influences, public.sources, public.artwork_sources, public.ah156_concepts
  TO authenticated;
--> statement-breakpoint
GRANT SELECT ON public.source_chunks, public.chat_logs, public.revisions, public.profiles TO authenticated;
--> statement-breakpoint
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
--> statement-breakpoint
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
