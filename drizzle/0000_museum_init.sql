CREATE SCHEMA IF NOT EXISTS "billy";
--> statement-breakpoint
CREATE TABLE "billy"."administrator" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"singleton_slot" integer DEFAULT 1 NOT NULL,
	"auth_subject" text NOT NULL,
	"disabled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "administrator_singleton_slot_unique" UNIQUE("singleton_slot"),
	CONSTRAINT "administrator_auth_subject_unique" UNIQUE("auth_subject"),
	CONSTRAINT "administrator_singleton" CHECK ("billy"."administrator"."singleton_slot" = 1)
);
--> statement-breakpoint
CREATE TABLE "billy"."audit_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_kind" text NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"item_id" uuid,
	"asset_id" uuid,
	"release_id" uuid,
	"operation_id" text,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"safe_detail" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "audit_event_actor_kind" CHECK ("billy"."audit_event"."actor_kind" in ('owner', 'system', 'anonymous'))
);
--> statement-breakpoint
CREATE TABLE "billy"."auth_account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "billy"."auth_rate_limit" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "auth_rate_limit_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "billy"."auth_session" (
	"id" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "billy"."auth_two_factor" (
	"id" text PRIMARY KEY NOT NULL,
	"secret" text NOT NULL,
	"backup_codes" text NOT NULL,
	"user_id" text NOT NULL,
	"verified" boolean DEFAULT true NOT NULL,
	"failed_verification_count" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "billy"."auth_user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"two_factor_enabled" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "billy"."auth_verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "billy"."content_draft" (
	"item_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"schema_version" integer DEFAULT 1 NOT NULL,
	"payload" jsonb NOT NULL,
	"payload_digest" text NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"base_release_id" uuid,
	CONSTRAINT "content_draft_item_id_locale_pk" PRIMARY KEY("item_id","locale"),
	CONSTRAINT "content_draft_locale" CHECK ("billy"."content_draft"."locale" in ('en', 'vi')),
	CONSTRAINT "content_draft_version" CHECK ("billy"."content_draft"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "billy"."content_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"internal_key" text NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	CONSTRAINT "content_item_internal_key_unique" UNIQUE("internal_key"),
	CONSTRAINT "content_item_id_kind" UNIQUE("id","kind"),
	CONSTRAINT "content_item_kind" CHECK ("billy"."content_item"."kind" in ('work', 'exhibition', 'profile'))
);
--> statement-breakpoint
CREATE TABLE "billy"."content_release" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"item_id" uuid NOT NULL,
	"item_kind" text NOT NULL,
	"locale" text NOT NULL,
	"release_number" integer NOT NULL,
	"schema_version" integer NOT NULL,
	"source_draft_version" integer NOT NULL,
	"payload_digest" text NOT NULL,
	"public_payload" jsonb NOT NULL,
	"published_by" uuid,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_release_number_uq" UNIQUE("item_id","locale","release_number"),
	CONSTRAINT "content_release_item_locale_uq" UNIQUE("id","item_id","locale"),
	CONSTRAINT "content_release_locale_uq" UNIQUE("id","locale"),
	CONSTRAINT "content_release_locale" CHECK ("billy"."content_release"."locale" in ('en', 'vi')),
	CONSTRAINT "content_release_number" CHECK ("billy"."content_release"."release_number" > 0)
);
--> statement-breakpoint
CREATE TABLE "billy"."draft_relation" (
	"item_id" uuid NOT NULL,
	"item_kind" text DEFAULT 'exhibition' NOT NULL,
	"role" text NOT NULL,
	"slot_key" text NOT NULL,
	"position" integer NOT NULL,
	"target_id" uuid NOT NULL,
	"target_kind" text DEFAULT 'work' NOT NULL,
	CONSTRAINT "draft_relation_item_id_role_slot_key_pk" PRIMARY KEY("item_id","role","slot_key"),
	CONSTRAINT "draft_relation_target_uq" UNIQUE("item_id","role","target_id"),
	CONSTRAINT "draft_relation_position_uq" UNIQUE("item_id","role","position"),
	CONSTRAINT "draft_relation_item_kind" CHECK ("billy"."draft_relation"."item_kind" = 'exhibition'),
	CONSTRAINT "draft_relation_role" CHECK ("billy"."draft_relation"."role" in ('exhibition_placement')),
	CONSTRAINT "draft_relation_target_kind" CHECK ("billy"."draft_relation"."target_kind" = 'work')
);
--> statement-breakpoint
CREATE TABLE "billy"."media_asset" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internal_key" text NOT NULL,
	"kind" text DEFAULT 'image' NOT NULL,
	"classification" text NOT NULL,
	"state" text NOT NULL,
	"private_locator" jsonb,
	"sha256" text,
	"bytes" integer,
	"width" integer,
	"height" integer,
	"mime" text,
	"provenance" jsonb NOT NULL,
	"rights_status" text DEFAULT 'unknown' NOT NULL,
	"rights_reviewed_by" uuid,
	"rights_reviewed_at" timestamp with time zone,
	"redaction_state" text DEFAULT 'pending' NOT NULL,
	"label" text NOT NULL,
	"policy_epoch" integer DEFAULT 0 NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deletion_requested_at" timestamp with time zone,
	CONSTRAINT "media_asset_internal_key_unique" UNIQUE("internal_key"),
	CONSTRAINT "media_asset_kind" CHECK ("billy"."media_asset"."kind" in ('image')),
	CONSTRAINT "media_asset_classification" CHECK ("billy"."media_asset"."classification" in ('real-project-media', 'conceptual-editorial-illustration', 'owner-identity')),
	CONSTRAINT "media_asset_state" CHECK ("billy"."media_asset"."state" in ('candidate', 'quarantined', 'validated', 'rejected', 'revoked', 'deleted')),
	CONSTRAINT "media_asset_rights" CHECK ("billy"."media_asset"."rights_status" in ('unknown', 'restricted', 'reviewed')),
	CONSTRAINT "media_asset_redaction" CHECK ("billy"."media_asset"."redaction_state" in ('pending', 'verified', 'not-required')),
	CONSTRAINT "media_asset_validated_binary" CHECK ("billy"."media_asset"."state" not in ('quarantined', 'validated') or ("billy"."media_asset"."private_locator" is not null and "billy"."media_asset"."sha256" is not null and "billy"."media_asset"."bytes" is not null and "billy"."media_asset"."width" is not null and "billy"."media_asset"."height" is not null)),
	CONSTRAINT "media_asset_validated_review" CHECK ("billy"."media_asset"."state" <> 'validated' or ("billy"."media_asset"."rights_status" = 'reviewed' and "billy"."media_asset"."redaction_state" in ('verified', 'not-required')))
);
--> statement-breakpoint
CREATE TABLE "billy"."media_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"asset_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"use_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_usage_use_uq" UNIQUE("item_id","locale","use_key")
);
--> statement-breakpoint
CREATE TABLE "billy"."operation_receipt" (
	"operation_id" text PRIMARY KEY NOT NULL,
	"request_digest" text NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"item_id" uuid,
	"result" jsonb NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "billy"."publication" (
	"item_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"release_id" uuid,
	"generation" integer DEFAULT 0 NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"changed_by" uuid,
	CONSTRAINT "publication_item_id_locale_pk" PRIMARY KEY("item_id","locale"),
	CONSTRAINT "publication_generation" CHECK ("billy"."publication"."generation" >= 0)
);
--> statement-breakpoint
CREATE TABLE "billy"."rate_limit_bucket" (
	"key" text PRIMARY KEY NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "billy"."release_media" (
	"release_id" uuid NOT NULL,
	"use_key" text NOT NULL,
	"item_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"asset_id" uuid NOT NULL,
	"public_ref" text NOT NULL,
	"public_description" jsonb NOT NULL,
	CONSTRAINT "release_media_release_id_use_key_pk" PRIMARY KEY("release_id","use_key"),
	CONSTRAINT "release_media_public_ref_unique" UNIQUE("public_ref")
);
--> statement-breakpoint
CREATE TABLE "billy"."release_relation" (
	"release_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"role" text NOT NULL,
	"slot_key" text NOT NULL,
	"position" integer NOT NULL,
	"target_id" uuid NOT NULL,
	"target_kind" text DEFAULT 'work' NOT NULL,
	"dependency" text NOT NULL,
	CONSTRAINT "release_relation_release_id_role_slot_key_pk" PRIMARY KEY("release_id","role","slot_key"),
	CONSTRAINT "release_relation_target_uq" UNIQUE("release_id","role","target_id"),
	CONSTRAINT "release_relation_position_uq" UNIQUE("release_id","role","position"),
	CONSTRAINT "release_relation_role" CHECK ("billy"."release_relation"."role" in ('exhibition_placement')),
	CONSTRAINT "release_relation_target_kind" CHECK ("billy"."release_relation"."target_kind" = 'work'),
	CONSTRAINT "release_relation_dependency" CHECK ("billy"."release_relation"."dependency" in ('required', 'optional')),
	CONSTRAINT "release_relation_position" CHECK ("billy"."release_relation"."position" >= 0)
);
--> statement-breakpoint
CREATE TABLE "billy"."session_guard" (
	"session_id" text PRIMARY KEY NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"stepped_up_at" timestamp with time zone,
	"recovery_used_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "billy"."work_slug" (
	"slug" text PRIMARY KEY NOT NULL,
	"item_id" uuid NOT NULL,
	"item_kind" text DEFAULT 'work' NOT NULL,
	"is_canonical" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "work_slug_format" CHECK ("billy"."work_slug"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length("billy"."work_slug"."slug") <= 120),
	CONSTRAINT "work_slug_kind" CHECK ("billy"."work_slug"."item_kind" = 'work')
);
--> statement-breakpoint
ALTER TABLE "billy"."administrator" ADD CONSTRAINT "administrator_auth_subject_auth_user_id_fk" FOREIGN KEY ("auth_subject") REFERENCES "billy"."auth_user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."audit_event" ADD CONSTRAINT "audit_event_actor_id_administrator_id_fk" FOREIGN KEY ("actor_id") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."auth_account" ADD CONSTRAINT "auth_account_user_id_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "billy"."auth_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."auth_session" ADD CONSTRAINT "auth_session_user_id_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "billy"."auth_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."auth_two_factor" ADD CONSTRAINT "auth_two_factor_user_id_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "billy"."auth_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."content_draft" ADD CONSTRAINT "content_draft_item_id_content_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "billy"."content_item"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."content_draft" ADD CONSTRAINT "content_draft_updated_by_administrator_id_fk" FOREIGN KEY ("updated_by") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."content_item" ADD CONSTRAINT "content_item_created_by_administrator_id_fk" FOREIGN KEY ("created_by") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."content_release" ADD CONSTRAINT "content_release_published_by_administrator_id_fk" FOREIGN KEY ("published_by") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."content_release" ADD CONSTRAINT "content_release_item_fk" FOREIGN KEY ("item_id","item_kind") REFERENCES "billy"."content_item"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."draft_relation" ADD CONSTRAINT "draft_relation_item_fk" FOREIGN KEY ("item_id","item_kind") REFERENCES "billy"."content_item"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."draft_relation" ADD CONSTRAINT "draft_relation_target_fk" FOREIGN KEY ("target_id","target_kind") REFERENCES "billy"."content_item"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."media_asset" ADD CONSTRAINT "media_asset_rights_reviewed_by_administrator_id_fk" FOREIGN KEY ("rights_reviewed_by") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."media_asset" ADD CONSTRAINT "media_asset_created_by_administrator_id_fk" FOREIGN KEY ("created_by") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."media_usage" ADD CONSTRAINT "media_usage_asset_id_media_asset_id_fk" FOREIGN KEY ("asset_id") REFERENCES "billy"."media_asset"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."media_usage" ADD CONSTRAINT "media_usage_draft_fk" FOREIGN KEY ("item_id","locale") REFERENCES "billy"."content_draft"("item_id","locale") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."operation_receipt" ADD CONSTRAINT "operation_receipt_actor_id_administrator_id_fk" FOREIGN KEY ("actor_id") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."publication" ADD CONSTRAINT "publication_changed_by_administrator_id_fk" FOREIGN KEY ("changed_by") REFERENCES "billy"."administrator"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."publication" ADD CONSTRAINT "publication_release_fk" FOREIGN KEY ("release_id","item_id","locale") REFERENCES "billy"."content_release"("id","item_id","locale") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."publication" ADD CONSTRAINT "publication_item_fk" FOREIGN KEY ("item_id") REFERENCES "billy"."content_item"("id") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."release_media" ADD CONSTRAINT "release_media_asset_id_media_asset_id_fk" FOREIGN KEY ("asset_id") REFERENCES "billy"."media_asset"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."release_media" ADD CONSTRAINT "release_media_release_fk" FOREIGN KEY ("release_id","item_id","locale") REFERENCES "billy"."content_release"("id","item_id","locale") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."release_relation" ADD CONSTRAINT "release_relation_release_fk" FOREIGN KEY ("release_id","locale") REFERENCES "billy"."content_release"("id","locale") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."release_relation" ADD CONSTRAINT "release_relation_target_fk" FOREIGN KEY ("target_id","target_kind") REFERENCES "billy"."content_item"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "billy"."session_guard" ADD CONSTRAINT "session_guard_session_id_auth_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "billy"."auth_session"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billy"."work_slug" ADD CONSTRAINT "work_slug_item_fk" FOREIGN KEY ("item_id","item_kind") REFERENCES "billy"."content_item"("id","kind") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
CREATE INDEX "audit_event_item_idx" ON "billy"."audit_event" USING btree ("item_id","occurred_at","id");--> statement-breakpoint
CREATE INDEX "audit_event_time_idx" ON "billy"."audit_event" USING btree ("occurred_at","id");--> statement-breakpoint
CREATE INDEX "audit_event_action_idx" ON "billy"."audit_event" USING btree ("action","occurred_at","id");--> statement-breakpoint
CREATE INDEX "auth_account_user_idx" ON "billy"."auth_account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "auth_session_user_idx" ON "billy"."auth_session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "auth_two_factor_user_idx" ON "billy"."auth_two_factor" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "auth_two_factor_secret_idx" ON "billy"."auth_two_factor" USING btree ("secret");--> statement-breakpoint
CREATE INDEX "auth_verification_identifier_idx" ON "billy"."auth_verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "content_draft_updated_idx" ON "billy"."content_draft" USING btree ("updated_at","item_id","locale");--> statement-breakpoint
CREATE INDEX "content_item_kind_idx" ON "billy"."content_item" USING btree ("kind","archived_at","created_at","id");--> statement-breakpoint
CREATE INDEX "media_asset_state_idx" ON "billy"."media_asset" USING btree ("state","created_at","id");--> statement-breakpoint
CREATE INDEX "media_usage_asset_idx" ON "billy"."media_usage" USING btree ("asset_id");--> statement-breakpoint
CREATE INDEX "release_media_asset_idx" ON "billy"."release_media" USING btree ("asset_id","release_id");--> statement-breakpoint
CREATE INDEX "release_relation_target_idx" ON "billy"."release_relation" USING btree ("target_id","locale","release_id");--> statement-breakpoint
CREATE UNIQUE INDEX "work_slug_canonical_idx" ON "billy"."work_slug" USING btree ("item_id") WHERE "billy"."work_slug"."is_canonical";--> statement-breakpoint
CREATE INDEX "work_slug_item_idx" ON "billy"."work_slug" USING btree ("item_id");