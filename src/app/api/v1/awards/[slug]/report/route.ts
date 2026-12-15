import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { handleApiError, newRequestId } from "@/lib/logger";
import { reportAward } from "@/services/awards";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/awards/:slug/report";

  try {
    enforceRateLimit(req, "report-award", 10, 10 * 60 * 1000);
    const { slug } = await context.params;
    const body = await parseJsonBody(req);
    const db = await ensureDbReady();
    const result = await reportAward(db, slug, body);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
