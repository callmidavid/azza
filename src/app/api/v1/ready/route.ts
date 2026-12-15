import { NextResponse } from "next/server";
import { ensureDbReady } from "@/db";
import { newRequestId } from "@/lib/logger";

export async function GET() {
  const requestId = newRequestId();
  try {
    const db = await ensureDbReady();
    await db.query("SELECT 1 AS ok");
    return NextResponse.json({
      ok: true,
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        code: "NOT_READY",
        message: "Database connectivity check failed.",
        requestId,
      },
      { status: 503 }
    );
  }
}
