import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit } from "@/lib/http";
import { handleApiError, logEvent, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { startGroupExchange } from "@/services/groups";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/groups/:id/start";

  try {
    enforceRateLimit(req, "start-exchange", 20, 5 * 60 * 1000);
    const { id } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const result = await startGroupExchange(db, id, sessionToken);

    logEvent("info", "Exchange start completed", {
      requestId,
      route,
      status: 200,
      alreadyAssigned: result.alreadyAssigned,
      durationMs: Date.now() - startMs,
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
