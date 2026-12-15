import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getInviteTokenSecret, getSessionSecret } from "./env";

/**
 * Generates a high-entropy URL-safe random token (default 32 bytes => 43 base64url chars).
 */
export function generateSecureToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/**
 * Generates a short unguessable public slug (12 bytes => 16 base64url chars, ~96 bits entropy).
 */
export function generateShareSlug(): string {
  return randomBytes(12).toString("base64url");
}

/**
 * Generates an 8-character uppercase recovery code (excluding confusing characters O/0/I/1/L).
 */
export function generateRecoveryCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const buf = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += alphabet[buf[i] % alphabet.length];
  }
  return out;
}

export function hashSessionToken(token: string): string {
  return createHmac("sha256", getSessionSecret()).update(token).digest("hex");
}

export function hashInviteToken(token: string): string {
  return createHmac("sha256", getInviteTokenSecret()).update(token).digest("hex");
}

export function hashRecoveryCode(code: string): string {
  const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return createHmac("sha256", getSessionSecret()).update(`recovery:${normalized}`).digest("hex");
}

/**
 * Safe one-way pseudonymous hash for structured logs and analytics (never reversible).
 */
export function hashForTelemetry(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}

export function safeTokenEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
