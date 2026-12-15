import { NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { listActiveAwardTemplates } from "@/services/awards";

export async function GET() {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/award-templates";

  try {
    const db = await ensureDbReady();
    const templates = await listActiveAwardTemplates(db);
    return NextResponse.json({ templates });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
