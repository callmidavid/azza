import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getEnv } from "./env";

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/**
 * Structured logger that NEVER logs gift titles, descriptions, requester identities, or full assignment maps.
 */
export function logEvent(
  level: LogLevel,
  message: string,
  meta: Record<string, string | number | boolean | null | undefined> = {}
): void {
  const configured = getEnv().LOG_LEVEL;
  if (LEVEL_RANK[level] < LEVEL_RANK[configured]) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else if (level === "warn") {
    console.warn(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function newRequestId(): string {
  return randomUUID();
}

export function handleApiError(err: unknown, requestId: string, route: string, startMs?: number) {
  const durationMs = startMs ? Date.now() - startMs : undefined;

  if (err instanceof ApiError) {
    logEvent(err.status >= 500 ? "error" : "warn", err.message, {
      requestId,
      route,
      status: err.status,
      code: err.code,
      durationMs,
    });
    return NextResponse.json(
      { code: err.code, message: err.message, requestId },
      { status: err.status }
    );
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0]?.message || "Invalid request input.";
    logEvent("warn", "Validation error", {
      requestId,
      route,
      status: 400,
      code: "VALIDATION_ERROR",
      durationMs,
    });
    return NextResponse.json(
      { code: "VALIDATION_ERROR", message: firstIssue, requestId },
      { status: 400 }
    );
  }

  // Never leak SQL errors, stack traces, internal IDs, or secrets
  logEvent("error", "Unhandled API error", {
    requestId,
    route,
    status: 500,
    code: "INTERNAL_ERROR",
    durationMs,
    errorName: err instanceof Error ? err.name : "UnknownError",
  });

  return NextResponse.json(
    {
      code: "INTERNAL_ERROR",
      message: "Something went wrong on our end. Please try again.",
      requestId,
    },
    { status: 500 }
  );
}
