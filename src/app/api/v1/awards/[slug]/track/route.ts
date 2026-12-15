import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady } from "@/db";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { ApiError, handleApiError, newRequestId } from "@/lib/logger";
import { recordAwardShare } from "@/services/stats";

const trackShareSchema = z.object({
  channel: z.enum(["whatsapp", "x", "native", "copy_image"]),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/awards/:slug/track";

  try {
    enforceRateLimit(req, "award-track", 40, 60 * 1000);
    const { slug } = await context.params;
    const body = await parseJsonBody(req);
    const { channel } = trackShareSchema.parse(body);

    const db = await ensureDbReady();
    const ok = await recordAwardShare(db, slug, channel);
    if (!ok) {
      throw new ApiError(404, "AWARD_NOT_FOUND", "Award card not found.");
    }

    return NextResponse.json({ tracked: true });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
