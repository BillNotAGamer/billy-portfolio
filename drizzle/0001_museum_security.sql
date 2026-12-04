-- Phase 05: access isolation and append-only history for the "billy" schema.
-- Non-destructive: it only revokes privileges that the schema's creator never granted, enables
-- row-level security with no policies (deny-all for every role except the owner), and adds
-- triggers that reject updates and deletes of release history and audit rows.

-- 1. Nobody but the owning role may use the schema: Supabase's Data API roles get nothing.
REVOKE ALL ON SCHEMA "billy" FROM PUBLIC;
--> statement-breakpoint
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON SCHEMA %I FROM %I', 'billy', r);
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA %I FROM %I', 'billy', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA %I FROM %I', 'billy', r);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA %I FROM %I', 'billy', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON TABLES FROM %I', 'billy', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON SEQUENCES FROM %I', 'billy', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON FUNCTIONS FROM %I', 'billy', r);
    END IF;
  END LOOP;
END $$;
--> statement-breakpoint

-- 2. Row-level security on every table, without policies: deny-all for non-owner roles.
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'billy' LOOP
    EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', 'billy', t.tablename);
  END LOOP;
END $$;
--> statement-breakpoint

-- 3. Release history and the audit trail are append-only (1A/01, 1A/03).
CREATE FUNCTION "billy"."reject_history_change"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION "billy"."reject_history_change"() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER "content_release_append_only" BEFORE UPDATE OR DELETE ON "billy"."content_release" FOR EACH ROW EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "release_relation_append_only" BEFORE UPDATE OR DELETE ON "billy"."release_relation" FOR EACH ROW EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "release_media_append_only" BEFORE UPDATE OR DELETE ON "billy"."release_media" FOR EACH ROW EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "audit_event_append_only" BEFORE UPDATE OR DELETE ON "billy"."audit_event" FOR EACH ROW EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "operation_receipt_append_only" BEFORE UPDATE OR DELETE ON "billy"."operation_receipt" FOR EACH ROW EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "content_release_no_truncate" BEFORE TRUNCATE ON "billy"."content_release" FOR EACH STATEMENT EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "release_relation_no_truncate" BEFORE TRUNCATE ON "billy"."release_relation" FOR EACH STATEMENT EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "release_media_no_truncate" BEFORE TRUNCATE ON "billy"."release_media" FOR EACH STATEMENT EXECUTE FUNCTION "billy"."reject_history_change"();
--> statement-breakpoint
CREATE TRIGGER "audit_event_no_truncate" BEFORE TRUNCATE ON "billy"."audit_event" FOR EACH STATEMENT EXECUTE FUNCTION "billy"."reject_history_change"();
