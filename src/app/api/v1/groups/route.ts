import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { enforceRateLimit, parseJsonBody } from "@/lib/http";
import { handleApiError, logEvent, newRequestId } from "@/lib/logger";
import { getOriginFromRequest } from "@/lib/request-origin";
import { attachSessionCookie, getOrCreateSessionToken, getSessionTokenFromCookies } from "@/lib/session";
import { buildGroupInviteUrl, buildWhatsAppGroupInviteText } from "@/lib/share";
import { createGroup } from "@/services/groups";

export async function POST(req: NextRequest) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/groups";

  try {
    enforceRateLimit(req, "create-group", 20, 10 * 60 * 1000);
    const body = await parseJsonBody(req);
    const existingCookie = await getSessionTokenFromCookies();
    const session = getOrCreateSessionToken(existingCookie);

    const db = await ensureDbReady();
    const created = await createGroup(db, body, session.tokenHash);

    const origin = getOriginFromRequest(req);
    const inviteUrl = buildGroupInviteUrl(created.inviteCode, origin);
    const whatsappText = buildWhatsAppGroupInviteText(created.groupName, inviteUrl);

    logEvent("info", "Group created", {
      requestId,
      route,
      status: 201,
      durationMs: Date.now() - startMs,
    });

    const res = NextResponse.json(
      {
        groupId: created.groupId,
        groupName: created.groupName,
        inviteCode: created.inviteCode,
        inviteUrl,
        whatsappText,
        currency: created.currency,
        budgetMin: created.budgetMin,
        budgetMax: created.budgetMax,
        exchangeAt: created.exchangeAt,
      },
      { status: 201 }
    );

    if (session.isNew) {
      attachSessionCookie(res, session.token);
    }

    return res;
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
