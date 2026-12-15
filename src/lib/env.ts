import { z } from "zod";

const envSchema = z.object({
  APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
  APP_BASE_URL: z.string().url().default("https://useazza.tech"),
  PUBLIC_ASSET_BASE_URL: z.string().url().optional(),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  DATABASE_URL: z.string().min(1).optional(),
  SESSION_SECRET: z.string().optional(),
  INVITE_TOKEN_SECRET: z.string().optional(),
  ADMIN_MODERATION_TOKEN: z.string().optional(),
  NEXT_PUBLIC_SUPPORT_EMAIL: z.string().email().default("hello@useazza.tech"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

/**
 * Validates environment configuration at runtime.
 * Fails loudly in staging/production when required secrets or DATABASE_URL are missing.
 */
export function getEnv(): AppEnv {
  if (cachedEnv && process.env.NODE_ENV === "production") return cachedEnv;

  const parsed = envSchema.safeParse({
    APP_ENV: process.env.APP_ENV || (process.env.NODE_ENV === "production" ? "production" : "development"),
    APP_BASE_URL: process.env.APP_BASE_URL || (process.env.NODE_ENV === "production" ? "https://useazza.tech" : "http://localhost:3000"),
    PUBLIC_ASSET_BASE_URL: process.env.PUBLIC_ASSET_BASE_URL || undefined,
    LOG_LEVEL: process.env.LOG_LEVEL || "info",
    DATABASE_URL: process.env.DATABASE_URL || undefined,
    SESSION_SECRET: process.env.SESSION_SECRET || undefined,
    INVITE_TOKEN_SECRET: process.env.INVITE_TOKEN_SECRET || undefined,
    ADMIN_MODERATION_TOKEN: process.env.ADMIN_MODERATION_TOKEN || undefined,
    NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@useazza.tech",
  });

  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }

  const data = parsed.data;
  const isStrictEnv = data.APP_ENV === "production" || data.APP_ENV === "staging";
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

  if (isStrictEnv && !isBuildPhase) {
    if (!data.DATABASE_URL) {
      throw new Error("DATABASE_URL is required in staging and production environments.");
    }
    if (!data.SESSION_SECRET || data.SESSION_SECRET.length < 32 || data.SESSION_SECRET.includes("replace-with")) {
      throw new Error("SESSION_SECRET must be at least 32 characters and non-placeholder in staging/production.");
    }
    if (!data.INVITE_TOKEN_SECRET || data.INVITE_TOKEN_SECRET.length < 32 || data.INVITE_TOKEN_SECRET.includes("replace-with")) {
      throw new Error("INVITE_TOKEN_SECRET must be at least 32 characters and non-placeholder in staging/production.");
    }
  }

  cachedEnv = data;
  return data;
}

export function getPublicBaseUrl(): string {
  const env = getEnv();
  return env.APP_BASE_URL.replace(/\/+$/, "");
}

export function getSessionSecret(): string {
  const env = getEnv();
  return env.SESSION_SECRET || "dev-only-session-secret-do-not-use-in-production-32chars";
}

export function getInviteTokenSecret(): string {
  const env = getEnv();
  return env.INVITE_TOKEN_SECRET || "dev-only-invite-secret-do-not-use-in-production-32chars";
}

export function resetEnvCacheForTests(): void {
  cachedEnv = null;
}
