import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getOriginFromRequest } from "@/lib/request-origin";
import { getAwardBySlug } from "@/services/awards";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/awards/:slug";

  try {
    const { slug } = await context.params;
    const db = await ensureDbReady();
    const award = await getAwardBySlug(db, slug, getOriginFromRequest(req));
    return NextResponse.json({ award });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
