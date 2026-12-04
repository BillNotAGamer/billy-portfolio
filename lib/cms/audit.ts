import type { Database, Tx } from "../db/client";
import { auditEvent } from "../db/schema";

/**
 * Administrative audit events (1A/01 audit_event). Never payloads, tokens, passwords, e-mail
 * addresses, provider locators or submitted content: only identifiers and bounded facts.
 */
export type AuditAction =
  | "owner.provisioned"
  | "owner.recovered"
  | "auth.signed_in"
  | "auth.sign_in_failed"
  | "auth.signed_out"
  | "auth.second_factor_failed"
  | "auth.recovery_code_used"
  | "auth.step_up"
  | "auth.step_up_failed"
  | "auth.totp_enabled"
  | "auth.totp_disabled"
  | "auth.backup_codes_regenerated"
  | "auth.password_changed"
  | "auth.sessions_revoked"
  | "auth.idle_timeout"
  | "auth.session_expired"
  | "access.denied"
  | "content.imported"
  | "item.created"
  | "item.archived"
  | "item.restored"
  | "item.deleted"
  | "draft.saved"
  | "draft.reverted"
  | "exhibition.reordered"
  | "content.published"
  | "content.unpublished"
  | "relation.visibility_changed"
  | "media.uploaded"
  | "media.upload_failed"
  | "media.validated"
  | "media.rejected"
  | "media.updated"
  | "media.replaced_in_drafts"
  | "media.deleted"
  | "media.delete_failed"
  | "media.orphan_removed"
  | "cache.revalidated";

export type Actor =
  | { kind: "owner"; adminId: string }
  | { kind: "system" }
  | { kind: "anonymous" };

export async function audit(
  db: Database | Tx,
  actor: Actor,
  action: AuditAction,
  refs: {
    itemId?: string | null;
    assetId?: string | null;
    releaseId?: string | null;
    operationId?: string | null;
    detail?: Record<string, string | number | boolean | null | string[]>;
  } = {},
) {
  await db.insert(auditEvent).values({
    actorKind: actor.kind,
    actorId: actor.kind === "owner" ? actor.adminId : null,
    action,
    itemId: refs.itemId ?? null,
    assetId: refs.assetId ?? null,
    releaseId: refs.releaseId ?? null,
    operationId: refs.operationId ?? null,
    safeDetail: refs.detail ?? {},
  });
}
