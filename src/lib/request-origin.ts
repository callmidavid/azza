import type { NextRequest } from "next/server";
import { getPublicBaseUrl } from "./env";

/**
 * Resolves the active origin for the current request (e.g. https://useazza.vercel.app or https://useazza.tech)
 * so Open Graph images, share links, and invite URLs always match the deployed host.
 */
export function getOriginFromHeaders(headers: Headers): string {
  const forwardedHost = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headers.get("host")?.split(",")[0]?.trim();

  if (host) {
    const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const isLocal =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]");
    const proto = forwardedProto || (isLocal ? "http" : "https");
    return `${proto}://${host}`;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return getPublicBaseUrl();
}

export function getOriginFromRequest(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.split(",")[0]?.trim();
  if (host) {
    return getOriginFromHeaders(req.headers);
  }
  if (req.nextUrl?.origin && req.nextUrl.origin !== "null") {
    return req.nextUrl.origin;
  }
  return getOriginFromHeaders(req.headers);
}
