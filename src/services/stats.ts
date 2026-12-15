import type { DbAdapter } from "@/db";
import { hashForTelemetry } from "@/lib/crypto";
import { isValidUuid } from "@/lib/validation";

export interface PublicStatsDto {
  activeVisitors: number;
  groupsCreated: number;
  exchangesAssigned: number;
  awardsCreated: number;
  awardsSharedOrDownloaded: number;
  updatedAt: string;
}

export async function recordVisitorHeartbeat(
  db: DbAdapter,
  visitorId: string
): Promise<void> {
  if (!isValidUuid(visitorId)) return;

  await db.query(
    `INSERT INTO visitor_heartbeats (visitor_id, last_seen_at)
     VALUES ($1, NOW())
     ON CONFLICT (visitor_id) DO UPDATE SET last_seen_at = NOW()`,
    [visitorId]
  );

  // Prune stale visitor rows older than 30 minutes to keep the table compact
  await db.query(
    `DELETE FROM visitor_heartbeats WHERE last_seen_at < NOW() - INTERVAL '30 minutes'`
  );
}

export async function recordAwardDownload(
  db: DbAdapter,
  shareSlug: string,
  templateKey: string,
  format: "landscape" | "4x5" | "9x16"
): Promise<void> {
  await db.query(
    `INSERT INTO audit_events (event_type, metadata)
     VALUES ($1, $2::jsonb)`,
    [
      "award_downloaded",
      JSON.stringify({
        templateKey,
        format,
        shareSlugHash: hashForTelemetry(shareSlug),
      }),
    ]
  );
}

export async function recordAwardShare(
  db: DbAdapter,
  shareSlug: string,
  channel: "whatsapp" | "x" | "native" | "copy_image"
): Promise<boolean> {
  const found = await db.query<{ template_key: string }>(
    `SELECT template_key FROM awards WHERE share_slug = $1 AND status = 'active'`,
    [shareSlug]
  );
  if (found.rows.length === 0) return false;

  await db.query(
    `INSERT INTO audit_events (event_type, metadata)
     VALUES ($1, $2::jsonb)`,
    [
      "award_shared",
      JSON.stringify({
        channel,
        templateKey: found.rows[0].template_key,
        shareSlugHash: hashForTelemetry(shareSlug),
      }),
    ]
  );
  return true;
}

export async function getPublicStats(db: DbAdapter): Promise<PublicStatsDto> {
  const [visitorsRes, groupsRes, assignedRes, awardsRes, sharedRes] = await Promise.all([
    db.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt
       FROM visitor_heartbeats
       WHERE last_seen_at >= NOW() - INTERVAL '5 minutes'`
    ),
    db.query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM groups`),
    db.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM groups WHERE status IN ('assigned', 'completed')`
    ),
    db.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM awards WHERE status = 'active'`
    ),
    db.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt
       FROM audit_events
       WHERE event_type IN ('award_downloaded', 'award_shared')`
    ),
  ]);

  return {
    activeVisitors: Number(visitorsRes.rows[0]?.cnt || 0),
    groupsCreated: Number(groupsRes.rows[0]?.cnt || 0),
    exchangesAssigned: Number(assignedRes.rows[0]?.cnt || 0),
    awardsCreated: Number(awardsRes.rows[0]?.cnt || 0),
    awardsSharedOrDownloaded: Number(sharedRes.rows[0]?.cnt || 0),
    updatedAt: new Date().toISOString(),
  };
}
