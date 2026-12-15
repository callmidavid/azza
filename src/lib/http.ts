import { NextRequest } from "next/server";
import { ApiError } from "./logger";
import { checkRateLimit, getClientIp } from "./rate-limit";

const MAX_BODY_BYTES = 32 * 1024; // 32 KB strict limit for JSON payloads

export async function parseJsonBody(req: NextRequest): Promise<unknown> {
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Request payload is too large.");
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    throw new ApiError(400, "INVALID_BODY", "Could not read request body.");
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Request payload is too large.");
  }

  if (!rawText.trim()) {
    return {};
  }

  try {
    return JSON.parse(rawText);
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }
}

export function enforceRateLimit(
  req: NextRequest,
  bucket: string,
  limit: number,
  windowMs: number
): void {
  const ip = getClientIp(req.headers);
  const res = checkRateLimit(bucket, ip, limit, windowMs);
  if (!res.allowed) {
    throw new ApiError(
      429,
      "RATE_LIMITED",
      `Too many requests. Please try again in ${res.retryAfterSeconds} seconds.`
    );
  }
}
