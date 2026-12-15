import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { getGroupDashboard } from "@/services/groups";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/groups/:id/me";

  try {
    const { id } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const dashboard = await getGroupDashboard(db, id, sessionToken);
    return NextResponse.json(dashboard);
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
