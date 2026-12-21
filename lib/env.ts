import { z } from "zod";

/**
 * Server configuration, validated once. Values never leave the server: nothing here is NEXT_PUBLIC,
 * and errors name the missing or invalid variables without echoing their values.
 */
const https = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const pgUrl = z
  .string()
  .regex(/^postgres(ql)?:\/\/[^\s]+$/, "must be a postgres:// URL");

const optionalPgUrl = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  pgUrl.optional(),
);

const optionalPoolMode = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? undefined
      : typeof value === "string"
        ? value.trim().toLowerCase()
        : value,
  z.enum(["transaction", "session", "direct"]).optional(),
);

const schema = z.object({
  SUPABASE_DATABASE_URL: pgUrl,
  /** Optional direct/session URI for maintenance operations (migrations, backups, restores). */
  SUPABASE_DIRECT_URL: optionalPgUrl,
  /** Optional explicit pooler mode override (auto-detected from URL when unset). */
  BILLY_DB_POOL_MODE: optionalPoolMode,
  IMAGEKIT_PUBLIC_KEY: z.string().min(8),
  IMAGEKIT_PRIVATE_KEY: z.string().min(8),
  IMAGEKIT_URL_ENDPOINT: z.string().refine(https, "must be an https URL"),
  BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters"),
  /** The one origin the admin is served from (exact match for Origin checks). */
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  /** ImageKit folder owned by this application; nothing outside it is ever listed or deleted. */
  BILLY_MEDIA_FOLDER: z
    .string()
    .regex(/^\/[a-z0-9_-]+(\/[a-z0-9_-]+)*$/)
    .default("/billy"),
});

export type ServerEnv = z.infer<typeof schema>;

let cached: ServerEnv | null = null;

export class ConfigurationError extends Error {
  constructor(public readonly variables: string[]) {
    super(
      `Server configuration is incomplete or invalid: ${variables.join(", ")}. See docs/operations/ENVIRONMENT.md.`,
    );
    this.name = "ConfigurationError";
  }
}

export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success)
    throw new ConfigurationError([
      ...new Set(parsed.error.issues.map((i) => String(i.path[0]))),
    ]);
  cached = parsed.data;
  return cached;
}

/** The admin origin, e.g. "http://localhost:3000". */
export const adminOrigin = () => new URL(serverEnv().BETTER_AUTH_URL).origin;

/**
 * Where public content comes from. "database" (default) reads published releases; "repository" reads
 * the verified records in content/ and is for tests and offline review only — never a silent fallback.
 */
export function contentSource(): "database" | "repository" {
  const value = process.env.BILLY_CONTENT_SOURCE?.trim();
  if (!value || value === "database") return "database";
  if (value === "repository") return "repository";
  throw new ConfigurationError(["BILLY_CONTENT_SOURCE"]);
}
