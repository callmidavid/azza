import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { getMyAssignedGift } from "@/services/groups";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/groups/:id/my-assignment";

  try {
    const { id } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const dto = await getMyAssignedGift(db, id, sessionToken);
    return NextResponse.json(dto, {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
