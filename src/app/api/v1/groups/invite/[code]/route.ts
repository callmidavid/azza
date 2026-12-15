import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit } from "@/lib/http";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { getInvitePreview } from "@/services/groups";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/groups/invite/:code";

  try {
    enforceRateLimit(req, "invite-preview", 60, 5 * 60 * 1000);
    const { code } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const preview = await getInvitePreview(db, code, sessionToken);
    return NextResponse.json(preview);
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
