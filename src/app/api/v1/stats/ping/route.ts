import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady } from "@/db";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getPublicStats, recordVisitorHeartbeat } from "@/services/stats";

const pingSchema = z.object({
  visitorId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/stats/ping";

  try {
    enforceRateLimit(req, "stats-ping", 60, 60 * 1000);
    const body = await parseJsonBody(req);
    const { visitorId } = pingSchema.parse(body);

    const db = await ensureDbReady();
    await recordVisitorHeartbeat(db, visitorId);
    const stats = await getPublicStats(db);

    return NextResponse.json(stats, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
