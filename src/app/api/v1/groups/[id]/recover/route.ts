import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { generateSecureToken, hashSessionToken } from "@/lib/crypto";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { handleApiError, newRequestId } from "@/lib/logger";
import { attachSessionCookie } from "@/lib/session";
import { recoverMemberSession } from "@/services/groups";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/groups/:id/recover";

  try {
    enforceRateLimit(req, "session-recover", 10, 10 * 60 * 1000);
    const { id } = await context.params;
    const body = await parseJsonBody(req);
    const newToken = generateSecureToken(32);
    const newTokenHash = hashSessionToken(newToken);

    const db = await ensureDbReady();
    const recovered = await recoverMemberSession(db, id, body, newTokenHash);

    const res = NextResponse.json(recovered);
    attachSessionCookie(res, newToken);
    return res;
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
