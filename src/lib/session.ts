import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { generateSecureToken, hashSessionToken } from "./crypto";
import { getEnv } from "./env";

export const SESSION_COOKIE_NAME = "azza_sid";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 60; // 60 days

export async function getSessionTokenFromCookies(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(SESSION_COOKIE_NAME)?.value?.trim();
  if (!value || value.length < 20 || value.length > 200) {
    return null;
  }
  return value;
}

export function getOrCreateSessionToken(existingToken: string | null): {
  token: string;
  tokenHash: string;
  isNew: boolean;
} {
  if (existingToken && existingToken.length >= 20 && existingToken.length <= 200) {
    return {
      token: existingToken,
      tokenHash: hashSessionToken(existingToken),
      isNew: false,
    };
  }
  const token = generateSecureToken(32);
  return {
    token,
    tokenHash: hashSessionToken(token),
    isNew: true,
  };
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  const env = getEnv();
  const isProdLike = env.APP_ENV === "production" || env.APP_ENV === "staging";
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProdLike,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}
