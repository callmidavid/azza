import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { handleApiError, logEvent, newRequestId } from "@/lib/logger";
import { attachSessionCookie, getOrCreateSessionToken, getSessionTokenFromCookies } from "@/lib/session";
import { joinGroupByInvite } from "@/services/groups";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/groups/invite/:code/join";

  try {
    enforceRateLimit(req, "invite-join", 30, 5 * 60 * 1000);
    const { code } = await context.params;
    const body = await parseJsonBody(req);
    const existingCookie = await getSessionTokenFromCookies();
    const session = getOrCreateSessionToken(existingCookie);

    const db = await ensureDbReady();
    const joined = await joinGroupByInvite(db, code, body, session.tokenHash);

    logEvent("info", "Participant joined group", {
      requestId,
      route,
      status: 200,
      alreadyMember: joined.alreadyMember,
      durationMs: Date.now() - startMs,
    });

    const res = NextResponse.json(joined, { status: 200 });
    if (session.isNew) {
      attachSessionCookie(res, session.token);
    }
    return res;
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
