import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getSessionTokenFromCookies } from "@/lib/session";
import { removeGroupMember } from "@/services/groups";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; memberId: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "DELETE /api/v1/groups/:id/members/:memberId";

  try {
    const { id, memberId } = await context.params;
    const sessionToken = await getSessionTokenFromCookies();
    const db = await ensureDbReady();
    const res = await removeGroupMember(db, id, memberId, sessionToken);
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
