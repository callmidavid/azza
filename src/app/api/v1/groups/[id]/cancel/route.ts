import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { cancelGroup } from "@/services/groups";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "POST /api/v1/groups/:id/cancel";

  try {
    const { id } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const res = await cancelGroup(db, id, sessionToken);
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
