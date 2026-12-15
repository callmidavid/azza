import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { handleApiError, logEvent, newRequestId } from "@/lib/logger";
import { getOriginFromRequest } from "@/lib/request-origin";
import { createAward } from "@/services/awards";

export async function POST(req: NextRequest) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/awards";

  try {
    enforceRateLimit(req, "create-award", 30, 5 * 60 * 1000);
    const body = await parseJsonBody(req);
    const db = await ensureDbReady();
    const origin = getOriginFromRequest(req);
    const award = await createAward(db, body, origin);

    logEvent("info", "Award created", {
      requestId,
      route,
      status: 201,
      templateKey: award.templateKey,
      themeKey: award.themeKey,
      durationMs: Date.now() - startMs,
    });

    return NextResponse.json({ award }, { status: 201 });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
