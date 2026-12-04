import { sql } from "drizzle-orm";
import type { Database } from "../db/client";
import { rateLimitBucket } from "../db/schema";

/**
 * Fixed-window counters in the database, so every server instance shares them (1B/02 §Rate limits).
 * Keys never contain a raw e-mail address or token: subjects are hashed by the caller.
 */
export type Limit = {
  key: string;
  max: number;
  windowSeconds: number;
  cost?: number;
};

export class RateLimitedError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super("Too many attempts. Please wait before trying again.");
    this.name = "RateLimitedError";
  }
}

/** Adds `cost` to the window and reports whether the limit still holds. */
export async function consume(db: Database, limit: Limit) {
  const cost = limit.cost ?? 1;
  const [row] = await db
    .insert(rateLimitBucket)
    .values({ key: limit.key, windowStart: new Date(), count: cost })
    .onConflictDoUpdate({
      target: rateLimitBucket.key,
      set: {
        count: sql`case when ${rateLimitBucket.windowStart} < now() - make_interval(secs => ${limit.windowSeconds}) then ${cost} else ${rateLimitBucket.count} + ${cost} end`,
        windowStart: sql`case when ${rateLimitBucket.windowStart} < now() - make_interval(secs => ${limit.windowSeconds}) then now() else ${rateLimitBucket.windowStart} end`,
      },
    })
    .returning({
      count: rateLimitBucket.count,
      windowStart: rateLimitBucket.windowStart,
    });
  const retryAfter = Math.max(
    1,
    Math.ceil(
      (row.windowStart.getTime() + limit.windowSeconds * 1000 - Date.now()) /
        1000,
    ),
  );
  return { allowed: row.count <= limit.max, count: row.count, retryAfter };
}

/** Throws RateLimitedError once the window is spent. */
export async function enforce(db: Database, limit: Limit) {
  const result = await consume(db, limit);
  if (!result.allowed)
    throw new RateLimitedError(Math.min(result.retryAfter, 900));
  return result;
}

/** Reads a window without spending it. */
export async function peek(
  db: Database,
  key: string,
  max: number,
  windowSeconds: number,
) {
  const rows = await db
    .select({
      count: rateLimitBucket.count,
      windowStart: rateLimitBucket.windowStart,
    })
    .from(rateLimitBucket)
    .where(sql`${rateLimitBucket.key} = ${key}`);
  const row = rows[0];
  if (!row || row.windowStart.getTime() + windowSeconds * 1000 < Date.now())
    return { blocked: false, retryAfter: 0 };
  const retryAfter = Math.ceil(
    (row.windowStart.getTime() + windowSeconds * 1000 - Date.now()) / 1000,
  );
  return {
    blocked: row.count >= max,
    retryAfter: Math.min(Math.max(retryAfter, 1), 900),
  };
}

export async function hashSubject(value: string) {
  const bytes = new TextEncoder().encode(
    `billy-subject-v1\n${value.trim().toLowerCase()}`,
  );
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)]
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
