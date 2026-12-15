import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit } from "@/lib/http";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { createOrRotateRecoveryCode } from "@/services/groups";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/groups/:id/recovery-code";

  try {
    enforceRateLimit(req, "recovery-code-gen", 10, 5 * 60 * 1000);
    const { id } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const res = await createOrRotateRecoveryCode(db, id, sessionToken);
    return NextResponse.json(res, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
