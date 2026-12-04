import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { dbSchemaName } from "./name";

/**
 * The Museum's persistent model (Phase 05). It follows the accepted database contract
 * (docs/museum-architecture/phase-1a/01_DATABASE_DOMAIN_CONTRACT.md): text + CHECK instead of enum
 * types, RESTRICT foreign keys, append-only releases, a publication pointer per item and locale,
 * relational placements and media references. Deviations are recorded in
 * docs/ARCHITECTURE.md §11.
 *
 * Everything lives in one PostgreSQL schema (`billy`) that Supabase's Data API does not expose and
 * that grants nothing to the anon/authenticated roles (migration 0001).
 */
export const billy = pgSchema(dbSchemaName());

const at = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "date" });
const created = () => at("created_at").notNull().defaultNow();

export const LOCALES = ["en", "vi"] as const;
export const ITEM_KINDS = ["work", "exhibition", "profile"] as const;
export const RELATION_ROLES = ["exhibition_placement"] as const;
export const MEDIA_STATES = [
  "candidate",
  "quarantined",
  "validated",
  "rejected",
  "revoked",
  "deleted",
] as const;
export const MEDIA_CLASSIFICATIONS = [
  "real-project-media",
  "conceptual-editorial-illustration",
  "owner-identity",
] as const;
const list = (values: readonly string[]) =>
  sql.raw(values.map((v) => `'${v}'`).join(", "));

// ---------------------------------------------------------------------------------------------
// Authentication (Better Auth's tables; vendor tables outside the twelve-table catalog, 1B/02).

export const authUser = billy.table("auth_user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  createdAt: created(),
  updatedAt: at("updated_at").notNull().defaultNow(),
});

export const authSession = billy.table(
  "auth_session",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    expiresAt: at("expires_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: created(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("auth_session_user_idx").on(t.userId)],
);

export const authAccount = billy.table(
  "auth_account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: at("access_token_expires_at"),
    refreshTokenExpiresAt: at("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: created(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("auth_account_user_idx").on(t.userId)],
);

export const authVerification = billy.table(
  "auth_verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: at("expires_at").notNull(),
    createdAt: created(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("auth_verification_identifier_idx").on(t.identifier)],
);

export const authTwoFactor = billy.table(
  "auth_two_factor",
  {
    id: text("id").primaryKey(),
    secret: text("secret").notNull(),
    backupCodes: text("backup_codes").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    verified: boolean("verified").notNull().default(true),
    failedVerificationCount: integer("failed_verification_count")
      .notNull()
      .default(0),
    lockedUntil: at("locked_until"),
  },
  (t) => [
    index("auth_two_factor_user_idx").on(t.userId),
    index("auth_two_factor_secret_idx").on(t.secret),
  ],
);

/** Better Auth's own request limiter (shared across instances through the database). */
export const authRateLimit = billy.table("auth_rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/** Idle limit and factor freshness per session (1B/02 §Sessions). */
export const sessionGuard = billy.table("session_guard", {
  sessionId: text("session_id")
    .primaryKey()
    .references(() => authSession.id, { onDelete: "cascade" }),
  lastSeenAt: at("last_seen_at").notNull().defaultNow(),
  steppedUpAt: at("stepped_up_at"),
  /** Set when the session signed in with a recovery code (Tier 1 recovery). */
  recoveryUsedAt: at("recovery_used_at"),
});

/** Fixed-window counters for limits Better Auth does not express (per subject, per upload volume). */
export const rateLimitBucket = billy.table("rate_limit_bucket", {
  key: text("key").primaryKey(),
  windowStart: at("window_start").notNull(),
  count: bigint("count", { mode: "number" }).notNull(),
});

// ---------------------------------------------------------------------------------------------
// The twelve-table catalog (1A/01 §Physical table catalog).

export const administrator = billy.table(
  "administrator",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    singletonSlot: integer("singleton_slot").notNull().default(1).unique(),
    /** Better Auth user id: an opaque subject, never the e-mail address. */
    authSubject: text("auth_subject")
      .notNull()
      .unique()
      .references(() => authUser.id, { onDelete: "restrict" }),
    disabledAt: at("disabled_at"),
    createdAt: created(),
  },
  (t) => [check("administrator_singleton", sql`${t.singletonSlot} = 1`)],
);

export const contentItem = billy.table(
  "content_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    internalKey: text("internal_key").notNull().unique(),
    archivedAt: at("archived_at"),
    createdAt: created(),
    /** Null for the initial repository import, made before the owner account exists. */
    createdBy: uuid("created_by").references(() => administrator.id, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    check("content_item_kind", sql`${t.kind} in (${list(ITEM_KINDS)})`),
    unique("content_item_id_kind").on(t.id, t.kind),
    index("content_item_kind_idx").on(t.kind, t.archivedAt, t.createdAt, t.id),
  ],
);

export const workSlug = billy.table(
  "work_slug",
  {
    slug: text("slug").primaryKey(),
    itemId: uuid("item_id").notNull(),
    itemKind: text("item_kind").notNull().default("work"),
    isCanonical: boolean("is_canonical").notNull(),
    createdAt: created(),
  },
  (t) => [
    check(
      "work_slug_format",
      sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(${t.slug}) <= 120`,
    ),
    check("work_slug_kind", sql`${t.itemKind} = 'work'`),
    foreignKey({
      name: "work_slug_item_fk",
      columns: [t.itemId, t.itemKind],
      foreignColumns: [contentItem.id, contentItem.kind],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    uniqueIndex("work_slug_canonical_idx")
      .on(t.itemId)
      .where(sql`${t.isCanonical}`),
    index("work_slug_item_idx").on(t.itemId),
  ],
);

export const contentDraft = billy.table(
  "content_draft",
  {
    itemId: uuid("item_id")
      .notNull()
      .references(() => contentItem.id, { onDelete: "restrict" }),
    locale: text("locale").notNull(),
    version: integer("version").notNull().default(1),
    schemaVersion: integer("schema_version").notNull().default(1),
    payload: jsonb("payload").notNull(),
    payloadDigest: text("payload_digest").notNull(),
    updatedBy: uuid("updated_by").references(() => administrator.id, {
      onDelete: "restrict",
    }),
    updatedAt: at("updated_at").notNull().defaultNow(),
    baseReleaseId: uuid("base_release_id"),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.locale] }),
    check("content_draft_locale", sql`${t.locale} in (${list(LOCALES)})`),
    check("content_draft_version", sql`${t.version} > 0`),
    index("content_draft_updated_idx").on(t.updatedAt, t.itemId, t.locale),
  ],
);

export const contentRelease = billy.table(
  "content_release",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id").notNull(),
    itemKind: text("item_kind").notNull(),
    locale: text("locale").notNull(),
    releaseNumber: integer("release_number").notNull(),
    schemaVersion: integer("schema_version").notNull(),
    sourceDraftVersion: integer("source_draft_version").notNull(),
    payloadDigest: text("payload_digest").notNull(),
    publicPayload: jsonb("public_payload").notNull(),
    publishedBy: uuid("published_by").references(() => administrator.id, {
      onDelete: "restrict",
    }),
    publishedAt: at("published_at").notNull().defaultNow(),
  },
  (t) => [
    check("content_release_locale", sql`${t.locale} in (${list(LOCALES)})`),
    check("content_release_number", sql`${t.releaseNumber} > 0`),
    foreignKey({
      name: "content_release_item_fk",
      columns: [t.itemId, t.itemKind],
      foreignColumns: [contentItem.id, contentItem.kind],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    unique("content_release_number_uq").on(t.itemId, t.locale, t.releaseNumber),
    unique("content_release_item_locale_uq").on(t.id, t.itemId, t.locale),
    unique("content_release_locale_uq").on(t.id, t.locale),
  ],
);

export const publication = billy.table(
  "publication",
  {
    itemId: uuid("item_id").notNull(),
    locale: text("locale").notNull(),
    /** Null: unpublished (the row and every release are kept). */
    releaseId: uuid("release_id"),
    generation: integer("generation").notNull().default(0),
    changedAt: at("changed_at").notNull().defaultNow(),
    changedBy: uuid("changed_by").references(() => administrator.id, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.locale] }),
    check("publication_generation", sql`${t.generation} >= 0`),
    foreignKey({
      name: "publication_release_fk",
      columns: [t.releaseId, t.itemId, t.locale],
      foreignColumns: [
        contentRelease.id,
        contentRelease.itemId,
        contentRelease.locale,
      ],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    foreignKey({
      name: "publication_item_fk",
      columns: [t.itemId],
      foreignColumns: [contentItem.id],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
  ],
);

export const releaseRelation = billy.table(
  "release_relation",
  {
    releaseId: uuid("release_id").notNull(),
    locale: text("locale").notNull(),
    role: text("role").notNull(),
    slotKey: text("slot_key").notNull(),
    position: integer("position").notNull(),
    targetId: uuid("target_id").notNull(),
    targetKind: text("target_kind").notNull().default("work"),
    dependency: text("dependency").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.releaseId, t.role, t.slotKey] }),
    check("release_relation_role", sql`${t.role} in (${list(RELATION_ROLES)})`),
    check("release_relation_target_kind", sql`${t.targetKind} = 'work'`),
    check(
      "release_relation_dependency",
      sql`${t.dependency} in ('required', 'optional')`,
    ),
    check("release_relation_position", sql`${t.position} >= 0`),
    foreignKey({
      name: "release_relation_release_fk",
      columns: [t.releaseId, t.locale],
      foreignColumns: [contentRelease.id, contentRelease.locale],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    foreignKey({
      name: "release_relation_target_fk",
      columns: [t.targetId, t.targetKind],
      foreignColumns: [contentItem.id, contentItem.kind],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    unique("release_relation_target_uq").on(t.releaseId, t.role, t.targetId),
    unique("release_relation_position_uq").on(t.releaseId, t.role, t.position),
    index("release_relation_target_idx").on(t.targetId, t.locale, t.releaseId),
  ],
);

/**
 * Draft placements of an exhibition: locale-independent, one Work per slot and one slot per Work,
 * enforced by the database. Publishing copies them into release_relation.
 */
export const draftRelation = billy.table(
  "draft_relation",
  {
    itemId: uuid("item_id").notNull(),
    itemKind: text("item_kind").notNull().default("exhibition"),
    role: text("role").notNull(),
    slotKey: text("slot_key").notNull(),
    position: integer("position").notNull(),
    targetId: uuid("target_id").notNull(),
    targetKind: text("target_kind").notNull().default("work"),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.role, t.slotKey] }),
    check("draft_relation_item_kind", sql`${t.itemKind} = 'exhibition'`),
    check("draft_relation_role", sql`${t.role} in (${list(RELATION_ROLES)})`),
    check("draft_relation_target_kind", sql`${t.targetKind} = 'work'`),
    foreignKey({
      name: "draft_relation_item_fk",
      columns: [t.itemId, t.itemKind],
      foreignColumns: [contentItem.id, contentItem.kind],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    foreignKey({
      name: "draft_relation_target_fk",
      columns: [t.targetId, t.targetKind],
      foreignColumns: [contentItem.id, contentItem.kind],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    unique("draft_relation_target_uq").on(t.itemId, t.role, t.targetId),
    unique("draft_relation_position_uq").on(t.itemId, t.role, t.position),
  ],
);

export const mediaAsset = billy.table(
  "media_asset",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    internalKey: text("internal_key").notNull().unique(),
    kind: text("kind").notNull().default("image"),
    classification: text("classification").notNull(),
    state: text("state").notNull(),
    /** Provider file id and path: private, never sent to a browser. */
    privateLocator: jsonb("private_locator").$type<{
      provider: "imagekit";
      fileId: string;
      filePath: string;
    } | null>(),
    sha256: text("sha256"),
    bytes: integer("bytes"),
    width: integer("width"),
    height: integer("height"),
    mime: text("mime"),
    /** Original file name and source notes (private). */
    provenance: jsonb("provenance")
      .notNull()
      .$type<{ source: string; originalName?: string; notes?: string }>(),
    rightsStatus: text("rights_status").notNull().default("unknown"),
    rightsReviewedBy: uuid("rights_reviewed_by").references(
      () => administrator.id,
      { onDelete: "restrict" },
    ),
    rightsReviewedAt: at("rights_reviewed_at"),
    redactionState: text("redaction_state").notNull().default("pending"),
    /** Owner's label in the library (private). */
    label: text("label").notNull(),
    policyEpoch: integer("policy_epoch").notNull().default(0),
    createdBy: uuid("created_by").references(() => administrator.id, {
      onDelete: "restrict",
    }),
    createdAt: created(),
    updatedAt: at("updated_at").notNull().defaultNow(),
    deletionRequestedAt: at("deletion_requested_at"),
  },
  (t) => [
    check("media_asset_kind", sql`${t.kind} in ('image')`),
    check(
      "media_asset_classification",
      sql`${t.classification} in (${list(MEDIA_CLASSIFICATIONS)})`,
    ),
    check("media_asset_state", sql`${t.state} in (${list(MEDIA_STATES)})`),
    check(
      "media_asset_rights",
      sql`${t.rightsStatus} in ('unknown', 'restricted', 'reviewed')`,
    ),
    check(
      "media_asset_redaction",
      sql`${t.redactionState} in ('pending', 'verified', 'not-required')`,
    ),
    check(
      "media_asset_validated_binary",
      sql`${t.state} not in ('quarantined', 'validated') or (${t.privateLocator} is not null and ${t.sha256} is not null and ${t.bytes} is not null and ${t.width} is not null and ${t.height} is not null)`,
    ),
    check(
      "media_asset_validated_review",
      sql`${t.state} <> 'validated' or (${t.rightsStatus} = 'reviewed' and ${t.redactionState} in ('verified', 'not-required'))`,
    ),
    index("media_asset_state_idx").on(t.state, t.createdAt, t.id),
  ],
);

/** Which draft (item, locale) refers to which asset, under which use key. */
export const mediaUsage = billy.table(
  "media_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => mediaAsset.id, { onDelete: "restrict" }),
    itemId: uuid("item_id").notNull(),
    locale: text("locale").notNull(),
    useKey: text("use_key").notNull(),
    createdAt: created(),
  },
  (t) => [
    foreignKey({
      name: "media_usage_draft_fk",
      columns: [t.itemId, t.locale],
      foreignColumns: [contentDraft.itemId, contentDraft.locale],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    unique("media_usage_use_uq").on(t.itemId, t.locale, t.useKey),
    index("media_usage_asset_idx").on(t.assetId),
  ],
);

export const releaseMedia = billy.table(
  "release_media",
  {
    releaseId: uuid("release_id").notNull(),
    useKey: text("use_key").notNull(),
    itemId: uuid("item_id").notNull(),
    locale: text("locale").notNull(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => mediaAsset.id, { onDelete: "restrict" }),
    /** Opaque reference in public media URLs (/media/p/<ref>/<width>.webp). */
    publicRef: text("public_ref").notNull().unique(),
    /** Geometry only; copy lives in the release payload. No locator, no URL. */
    publicDescription: jsonb("public_description")
      .notNull()
      .$type<{ width: number; height: number }>(),
  },
  (t) => [
    primaryKey({ columns: [t.releaseId, t.useKey] }),
    foreignKey({
      name: "release_media_release_fk",
      columns: [t.releaseId, t.itemId, t.locale],
      foreignColumns: [
        contentRelease.id,
        contentRelease.itemId,
        contentRelease.locale,
      ],
    })
      .onDelete("restrict")
      .onUpdate("restrict"),
    index("release_media_asset_idx").on(t.assetId, t.releaseId),
  ],
);

export const auditEvent = billy.table(
  "audit_event",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorKind: text("actor_kind").notNull(),
    actorId: uuid("actor_id").references(() => administrator.id, {
      onDelete: "restrict",
    }),
    action: text("action").notNull(),
    itemId: uuid("item_id"),
    assetId: uuid("asset_id"),
    releaseId: uuid("release_id"),
    operationId: text("operation_id"),
    occurredAt: at("occurred_at").notNull().defaultNow(),
    safeDetail: jsonb("safe_detail")
      .notNull()
      .default(sql`'{}'::jsonb`)
      .$type<Record<string, unknown>>(),
  },
  (t) => [
    check(
      "audit_event_actor_kind",
      sql`${t.actorKind} in ('owner', 'system', 'anonymous')`,
    ),
    index("audit_event_item_idx").on(t.itemId, t.occurredAt, t.id),
    index("audit_event_time_idx").on(t.occurredAt, t.id),
    index("audit_event_action_idx").on(t.action, t.occurredAt, t.id),
  ],
);

export const operationReceipt = billy.table("operation_receipt", {
  operationId: text("operation_id").primaryKey(),
  requestDigest: text("request_digest").notNull(),
  actorId: uuid("actor_id").references(() => administrator.id, {
    onDelete: "restrict",
  }),
  action: text("action").notNull(),
  itemId: uuid("item_id"),
  result: jsonb("result").notNull().$type<Record<string, unknown>>(),
  completedAt: at("completed_at").notNull().defaultNow(),
});
