import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { parseJsonBody } from "@/lib/http";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { getMyGiftRequest, upsertMyGiftRequest } from "@/services/groups";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/groups/:id/my-request";

  try {
    const { id } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const reqDto = await getMyGiftRequest(db, id, sessionToken);
    return NextResponse.json({ giftRequest: reqDto });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "PUT /api/v1/groups/:id/my-request";

  try {
    const { id } = await context.params;
    const body = await parseJsonBody(req);
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const saved = await upsertMyGiftRequest(db, id, sessionToken, body);
    return NextResponse.json({ giftRequest: saved });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
