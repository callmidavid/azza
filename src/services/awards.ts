import type { DbAdapter } from "@/db";
import { generateShareSlug, hashForTelemetry } from "@/lib/crypto";
import { ApiError } from "@/lib/logger";
import {
  buildAwardImageUrl,
  buildAwardShareUrl,
  buildWhatsAppAwardShareText,
} from "@/lib/share";
import {
  type AwardThemeKey,
  createAwardSchema,
  reportAwardSchema,
} from "@/lib/validation";

export interface AwardTemplateDto {
  key: string;
  title: string;
  category: "funny" | "positive";
  defaultCopy: string;
  themeKey: AwardThemeKey;
  badgeLabel: string;
  sortOrder: number;
}

export interface AwardDto {
  shareSlug: string;
  templateKey: string;
  title: string;
  category: "funny" | "positive";
  badgeLabel: string;
  recipientName: string;
  customMessage: string | null;
  defaultCopy: string;
  themeKey: AwardThemeKey;
  createdAt: string;
  shareUrl: string;
  imageUrl4x5: string;
  imageUrl9x16: string;
  whatsappText: string;
}

export async function listActiveAwardTemplates(db: DbAdapter): Promise<AwardTemplateDto[]> {
  const res = await db.query<{
    key: string;
    title: string;
    category: "funny" | "positive";
    default_copy: string;
    theme_key: AwardThemeKey;
    badge_label: string;
    sort_order: number;
  }>(
    `SELECT key, title, category, default_copy, theme_key, badge_label, sort_order
     FROM award_templates
     WHERE active = TRUE
     ORDER BY sort_order ASC, key ASC`
  );

  return res.rows.map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    defaultCopy: r.default_copy,
    themeKey: r.theme_key,
    badgeLabel: r.badge_label,
    sortOrder: r.sort_order,
  }));
}

export async function createAward(
  db: DbAdapter,
  rawInput: unknown,
  baseUrl?: string
): Promise<AwardDto> {
  const input = createAwardSchema.parse(rawInput);

  const tplRes = await db.query<{
    key: string;
    title: string;
    category: "funny" | "positive";
    default_copy: string;
    theme_key: AwardThemeKey;
    badge_label: string;
  }>(
    `SELECT key, title, category, default_copy, theme_key, badge_label
     FROM award_templates
     WHERE key = $1 AND active = TRUE`,
    [input.templateKey]
  );

  if (tplRes.rows.length === 0) {
    throw new ApiError(404, "TEMPLATE_NOT_FOUND", "Selected award template does not exist.");
  }

  const tpl = tplRes.rows[0];
  const themeKey: AwardThemeKey = input.themeKey || tpl.theme_key;
  const shareSlug = generateShareSlug();

  const insertRes = await db.query<{ created_at: string }>(
    `INSERT INTO awards (share_slug, template_key, recipient_name, custom_message, theme_key, status)
     VALUES ($1, $2, $3, $4, $5, 'active')
     RETURNING created_at`,
    [shareSlug, tpl.key, input.recipientName, input.customMessage, themeKey]
  );

  await db.query(
    `INSERT INTO audit_events (event_type, metadata)
     VALUES ($1, $2::jsonb)`,
    [
      "award_created",
      JSON.stringify({
        templateKey: tpl.key,
        themeKey,
        shareSlugHash: hashForTelemetry(shareSlug),
      }),
    ]
  );

  const shareUrl = buildAwardShareUrl(shareSlug, baseUrl);
  return {
    shareSlug,
    templateKey: tpl.key,
    title: tpl.title,
    category: tpl.category,
    badgeLabel: tpl.badge_label,
    recipientName: input.recipientName,
    customMessage: input.customMessage,
    defaultCopy: tpl.default_copy,
    themeKey,
    createdAt: insertRes.rows[0].created_at,
    shareUrl,
    imageUrl4x5: buildAwardImageUrl(shareSlug, "4x5", baseUrl),
    imageUrl9x16: buildAwardImageUrl(shareSlug, "9x16", baseUrl),
    whatsappText: buildWhatsAppAwardShareText(input.recipientName, tpl.title, shareUrl, baseUrl),
  };
}

export async function getAwardBySlug(
  db: DbAdapter,
  shareSlug: string,
  baseUrl?: string
): Promise<AwardDto> {
  if (!shareSlug || shareSlug.length < 6 || shareSlug.length > 64) {
    throw new ApiError(404, "AWARD_NOT_FOUND", "This award card could not be found.");
  }

  const res = await db.query<{
    share_slug: string;
    template_key: string;
    title: string;
    category: "funny" | "positive";
    badge_label: string;
    recipient_name: string;
    custom_message: string | null;
    default_copy: string;
    theme_key: AwardThemeKey;
    created_at: string;
  }>(
    `SELECT
       a.share_slug,
       a.template_key,
       t.title,
       t.category,
       t.badge_label,
       a.recipient_name,
       a.custom_message,
       t.default_copy,
       a.theme_key,
       a.created_at
     FROM awards a
     JOIN award_templates t ON t.key = a.template_key
     WHERE a.share_slug = $1 AND a.status = 'active'`,
    [shareSlug]
  );

  if (res.rows.length === 0) {
    throw new ApiError(404, "AWARD_NOT_FOUND", "This award card could not be found.");
  }

  const row = res.rows[0];
  const shareUrl = buildAwardShareUrl(row.share_slug, baseUrl);

  return {
    shareSlug: row.share_slug,
    templateKey: row.template_key,
    title: row.title,
    category: row.category,
    badgeLabel: row.badge_label,
    recipientName: row.recipient_name,
    customMessage: row.custom_message,
    defaultCopy: row.default_copy,
    themeKey: row.theme_key,
    createdAt: row.created_at,
    shareUrl,
    imageUrl4x5: buildAwardImageUrl(row.share_slug, "4x5", baseUrl),
    imageUrl9x16: buildAwardImageUrl(row.share_slug, "9x16", baseUrl),
    whatsappText: buildWhatsAppAwardShareText(row.recipient_name, row.title, shareUrl, baseUrl),
  };
}

export async function reportAward(
  db: DbAdapter,
  shareSlug: string,
  rawInput: unknown
): Promise<{ reported: true }> {
  const input = reportAwardSchema.parse(rawInput);

  const awardRes = await db.query<{ id: string }>(
    `SELECT id FROM awards WHERE share_slug = $1 AND status = 'active'`,
    [shareSlug]
  );

  if (awardRes.rows.length === 0) {
    throw new ApiError(404, "AWARD_NOT_FOUND", "Award card not found.");
  }

  await db.query(
    `INSERT INTO award_reports (award_id, reason, details) VALUES ($1, $2, $3)`,
    [awardRes.rows[0].id, input.reason, input.details]
  );

  return { reported: true };
}
