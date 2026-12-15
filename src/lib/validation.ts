import { z } from "zod";

/**
 * Strips invisible control chars (keeping standard spaces/newlines where allowed) and trims.
 */
export function cleanSingleLineText(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

export function cleanMultiLineText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

/**
 * Validates optional external HTTP/HTTPS URL safely (prevents javascript:, data:, file:, etc.).
 * Never fetches user URLs server-side (SSRF mitigation).
 */
export function validateHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500) {
    throw new Error("URL must be 500 characters or fewer.");
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Please enter a valid web link starting with https:// or http://.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http:// or https:// links are allowed.");
  }
  return parsed.toString();
}

export const SUPPORTED_CURRENCIES = ["NGN", "USD", "GBP", "EUR", "GHS", "KES", "CAD"] as const;

export const createGroupSchema = z
  .object({
    name: z
      .string()
      .transform(cleanSingleLineText)
      .refine((v) => v.length >= 2 && v.length <= 60, {
        message: "Group name must be between 2 and 60 characters.",
      }),
    creatorDisplayName: z
      .string()
      .transform(cleanSingleLineText)
      .refine((v) => v.length >= 1 && v.length <= 40, {
        message: "Your display name must be between 1 and 40 characters.",
      }),
    currency: z.enum(SUPPORTED_CURRENCIES).default("NGN"),
    budgetMin: z
      .union([z.number(), z.string(), z.null(), z.undefined()])
      .transform((v) => {
        if (v === null || v === undefined || v === "") return null;
        const num = Number(v);
        return Number.isFinite(num) ? Math.round(num) : NaN;
      })
      .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 100_000_000), {
        message: "Minimum budget must be a valid positive number.",
      }),
    budgetMax: z
      .union([z.number(), z.string(), z.null(), z.undefined()])
      .transform((v) => {
        if (v === null || v === undefined || v === "") return null;
        const num = Number(v);
        return Number.isFinite(num) ? Math.round(num) : NaN;
      })
      .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 100_000_000), {
        message: "Maximum budget must be a valid positive number.",
      }),
    exchangeAt: z
      .union([z.string(), z.null(), z.undefined()])
      .transform((v) => {
        if (!v || !v.trim()) return null;
        const d = new Date(v);
        return Number.isNaN(d.getTime()) ? "INVALID" : d.toISOString();
      })
      .refine((v) => v !== "INVALID", {
        message: "Please provide a valid exchange date.",
      }),
  })
  .refine(
    (data) =>
      data.budgetMin === null || data.budgetMax === null || data.budgetMax >= data.budgetMin,
    {
      message: "Maximum budget must be greater than or equal to minimum budget.",
      path: ["budgetMax"],
    }
  );

export const joinGroupSchema = z.object({
  displayName: z
    .string()
    .transform(cleanSingleLineText)
    .refine((v) => v.length >= 1 && v.length <= 40, {
      message: "Display name must be between 1 and 40 characters.",
    }),
});

export const giftRequestSchema = z.object({
  title: z
    .string()
    .transform(cleanSingleLineText)
    .refine((v) => v.length >= 3 && v.length <= 100, {
      message: "Gift title must be between 3 and 100 characters.",
    }),
  description: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? cleanMultiLineText(v) : null))
    .refine((v) => v === null || v.length <= 500, {
      message: "Description must be 500 characters or fewer.",
    }),
  productUrl: z
    .string()
    .optional()
    .nullable()
    .transform((v) => {
      if (!v || !v.trim()) return null;
      return v.trim();
    })
    .refine(
      (v) => {
        if (!v) return true;
        try {
          validateHttpUrl(v);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Product link must be a valid http:// or https:// URL." }
    )
    .transform((v) => (v ? validateHttpUrl(v) : null)),
  imageUrl: z
    .string()
    .optional()
    .nullable()
    .transform((v) => {
      if (!v || !v.trim()) return null;
      return v.trim();
    })
    .refine(
      (v) => {
        if (!v) return true;
        try {
          validateHttpUrl(v);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Reference image link must be a valid http:// or https:// URL." }
    )
    .transform((v) => (v ? validateHttpUrl(v) : null)),
  preferences: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? cleanSingleLineText(v) : null))
    .refine((v) => v === null || v.length <= 200, {
      message: "Size, colour or preferences must be 200 characters or fewer.",
    }),
});

export const AWARD_THEME_KEYS = [
  "evergreen-gold",
  "crimson-cream",
  "cream-evergreen",
  "midnight-gold",
] as const;

export type AwardThemeKey = (typeof AWARD_THEME_KEYS)[number];

export const createAwardSchema = z.object({
  templateKey: z.string().min(1).max(64),
  recipientName: z
    .string()
    .transform(cleanSingleLineText)
    .refine((v) => v.length >= 1 && v.length <= 50, {
      message: "Recipient name must be between 1 and 50 characters.",
    }),
  customMessage: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? cleanMultiLineText(v) : null))
    .refine((v) => v === null || v.length <= 100, {
      message: "Custom message must be 100 characters or fewer.",
    }),
  themeKey: z.enum(AWARD_THEME_KEYS).optional(),
});

export const reportAwardSchema = z.object({
  reason: z.enum([
    "harassment_or_bullying",
    "hate_speech",
    "impersonation_or_doxxing",
    "spam",
    "other",
  ]),
  details: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? cleanMultiLineText(v) : null))
    .refine((v) => v === null || v.length <= 500, {
      message: "Details must be 500 characters or fewer.",
    }),
});

export const recoverSessionSchema = z.object({
  recoveryCode: z
    .string()
    .transform((v) => v.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""))
    .refine((v) => v.length === 8, {
      message: "Recovery code must be 8 characters.",
    }),
});

export function isValidUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
