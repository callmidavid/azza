import { NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getPublicStats } from "@/services/stats";

export async function GET() {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/stats";

  try {
    const db = await ensureDbReady();
    const stats = await getPublicStats(db);
    return NextResponse.json(stats, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
