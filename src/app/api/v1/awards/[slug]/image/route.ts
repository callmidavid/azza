import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { type AwardImageFormat, renderAwardPng } from "@/lib/award-renderer";
import { handleApiError, newRequestId } from "@/lib/logger";
import { getAwardBySlug } from "@/services/awards";
import { recordAwardDownload } from "@/services/stats";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const requestId = newRequestId();
  const startMs = Date.now();
  const route = "GET /api/v1/awards/:slug/image";

  try {
    const { slug } = await context.params;
    const rawFormat = req.nextUrl.searchParams.get("format");
    const format: AwardImageFormat = rawFormat === "9x16" ? "9x16" : "landscape";
    const download = req.nextUrl.searchParams.get("download") === "1";

    const db = await ensureDbReady();
    const award = await getAwardBySlug(db, slug);
    const pngBuffer = await renderAwardPng(award, format);

    const safeFilePart = award.recipientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "friend";

    const headers: Record<string, string> = {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      "Access-Control-Allow-Origin": "*",
    };

    if (download) {
      headers["Content-Disposition"] = `attachment; filename="azza-award-${safeFilePart}-${format}.png"`;
      await recordAwardDownload(db, award.shareSlug, award.templateKey, format);
    }

    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers,
    });
  } catch (err) {
    return handleApiError(err, requestId, route, startMs);
  }
}
