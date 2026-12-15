import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createInMemoryTestDb, setDbForTests, type DbAdapter } from "@/db";
import { runMigrations, seedAwardTemplates } from "@/db/migrate";
import { resetEnvCacheForTests } from "@/lib/env";
import { resetRateLimitsForTests } from "@/lib/rate-limit";

// Mock next/headers cookies() per request using an in-memory map controlled by test
let currentCookieStore: Map<string, string> = new Map();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = currentCookieStore.get(name);
      return value ? { name, value } : undefined;
    },
  }),
}));

import { GET as healthGet } from "@/app/api/v1/health/route";
import { GET as readyGet } from "@/app/api/v1/ready/route";
import { POST as createGroupPost } from "@/app/api/v1/groups/route";
import { GET as invitePreviewGet } from "@/app/api/v1/groups/invite/[code]/route";
import { POST as inviteJoinPost } from "@/app/api/v1/groups/invite/[code]/join/route";
import { PUT as myRequestPut } from "@/app/api/v1/groups/[id]/my-request/route";
import { POST as startPost } from "@/app/api/v1/groups/[id]/start/route";
import { GET as myAssignmentGet } from "@/app/api/v1/groups/[id]/my-assignment/route";
import { GET as awardTemplatesGet } from "@/app/api/v1/award-templates/route";
import { POST as createAwardPost } from "@/app/api/v1/awards/route";
import { GET as awardImageGet } from "@/app/api/v1/awards/[slug]/image/route";
import { POST as awardTrackPost } from "@/app/api/v1/awards/[slug]/track/route";
import { GET as statsGet } from "@/app/api/v1/stats/route";
import { POST as statsPingPost } from "@/app/api/v1/stats/ping/route";

function extractCookieToken(setCookieHeader: string | null): string | null {
  if (!setCookieHeader) return null;
  const match = setCookieHeader.match(/azza_sid=([^;]+)/);
  return match ? match[1] : null;
}

describe("HTTP API routes end-to-end", () => {
  let db: DbAdapter;

  beforeEach(async () => {
    resetEnvCacheForTests();
    resetRateLimitsForTests();
    currentCookieStore = new Map();
    db = createInMemoryTestDb();
    await runMigrations(db);
    await seedAwardTemplates(db);
    setDbForTests(db);
  });

  afterEach(async () => {
    setDbForTests(null);
    await db.close();
  });

  it("serves health and ready probes", async () => {
    const hRes = await healthGet();
    expect(hRes.status).toBe(200);
    expect((await hRes.json()).ok).toBe(true);

    const rRes = await readyGet();
    expect(rRes.status).toBe(200);
    expect((await rRes.json()).database).toBe("connected");
  });

  it("executes full HTTP gift exchange with HttpOnly cookies and consistent error shapes", async () => {
    // 1. Host creates group
    const createReq = new NextRequest("https://useazza.tech/api/v1/groups", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "1.1.1.1" },
      body: JSON.stringify({
        name: "API Route Squad",
        creatorDisplayName: "HostAda",
        currency: "NGN",
      }),
    });
    const createRes = await createGroupPost(createReq);
    expect(createRes.status).toBe(201);
    const hostCookie = extractCookieToken(createRes.headers.get("set-cookie"));
    expect(hostCookie).toBeTruthy();
    const { groupId, inviteCode } = await createRes.json();

    // 2. Visitor previews invite without cookie
    currentCookieStore = new Map();
    const previewRes = await invitePreviewGet(
      new NextRequest(`https://useazza.tech/api/v1/groups/invite/${inviteCode}`),
      { params: Promise.resolve({ code: inviteCode }) }
    );
    expect(previewRes.status).toBe(200);
    const preview = await previewRes.json();
    expect(preview.groupName).toBe("API Route Squad");
    expect(preview.groupId).toBeNull();

    // 3. Two friends join
    const joinFriend = async (name: string, ip: string) => {
      currentCookieStore = new Map();
      const res = await inviteJoinPost(
        new NextRequest(`https://useazza.tech/api/v1/groups/invite/${inviteCode}/join`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": ip },
          body: JSON.stringify({ displayName: name }),
        }),
        { params: Promise.resolve({ code: inviteCode }) }
      );
      expect(res.status).toBe(200);
      return extractCookieToken(res.headers.get("set-cookie"))!;
    };

    const p2Cookie = await joinFriend("FriendB", "2.2.2.2");
    const p3Cookie = await joinFriend("FriendC", "3.3.3.3");

    // 4. All 3 submit gift requests
    const submitWish = async (cookie: string, title: string) => {
      currentCookieStore = new Map([["azza_sid", cookie]]);
      const res = await myRequestPut(
        new NextRequest(`https://useazza.tech/api/v1/groups/${groupId}/my-request`, {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ title }),
        }),
        { params: Promise.resolve({ id: groupId }) }
      );
      expect(res.status).toBe(200);
    };

    await submitWish(hostCookie!, "Wireless Speaker");
    await submitWish(p2Cookie, "Leather Wallet");
    await submitWish(p3Cookie, "Scented Candle");

    // 5. Non-host start returns structured 403 error { code, message, requestId }
    currentCookieStore = new Map([["azza_sid", p2Cookie]]);
    const badStartRes = await startPost(
      new NextRequest(`https://useazza.tech/api/v1/groups/${groupId}/start`, { method: "POST" }),
      { params: Promise.resolve({ id: groupId }) }
    );
    expect(badStartRes.status).toBe(403);
    const badStartJson = await badStartRes.json();
    expect(badStartJson.code).toBe("HOST_REQUIRED");
    expect(badStartJson.requestId).toBeTruthy();

    // 6. Host starts exchange
    currentCookieStore = new Map([["azza_sid", hostCookie!]]);
    const startRes = await startPost(
      new NextRequest(`https://useazza.tech/api/v1/groups/${groupId}/start`, { method: "POST" }),
      { params: Promise.resolve({ id: groupId }) }
    );
    expect(startRes.status).toBe(200);

    // 7. Each participant fetches assignment with zero requester leakage
    for (const [cookie, ownTitle] of [
      [hostCookie!, "Wireless Speaker"],
      [p2Cookie, "Leather Wallet"],
      [p3Cookie, "Scented Candle"],
    ] as const) {
      currentCookieStore = new Map([["azza_sid", cookie]]);
      const assignRes = await myAssignmentGet(
        new NextRequest(`https://useazza.tech/api/v1/groups/${groupId}/my-assignment`),
        { params: Promise.resolve({ id: groupId }) }
      );
      expect(assignRes.status).toBe(200);
      const json = await assignRes.json();
      expect(json.assignedGift.title).not.toBe(ownTitle);
      const raw = JSON.stringify(json);
      expect(raw).not.toContain("HostAda");
      expect(raw).not.toContain("FriendB");
      expect(raw).not.toContain("FriendC");
    }
  });

  it("lists templates, creates an award, renders PNG HTTP response, and enforces rate limit", async () => {
    const tplRes = await awardTemplatesGet();
    expect(tplRes.status).toBe(200);
    const { templates } = await tplRes.json();
    expect(templates.length).toBeGreaterThanOrEqual(14);

    const createRes = await createAwardPost(
      new NextRequest("https://useazza.tech/api/v1/awards", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "9.9.9.9" },
        body: JSON.stringify({
          templateKey: templates[0].key,
          recipientName: "Kola",
          customMessage: "Never late to brunch, always late to meetings.",
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const { award } = await createRes.json();

    const imgRes = await awardImageGet(
      new NextRequest(
        `https://useazza.tech/api/v1/awards/${award.shareSlug}/image?format=4x5&download=1`
      ),
      { params: Promise.resolve({ slug: award.shareSlug }) }
    );
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers.get("content-type")).toBe("image/png");
    expect(imgRes.headers.get("content-disposition")).toContain("attachment;");

    // Verify rate limiter trips after 30 calls on same IP
    for (let i = 0; i < 29; i++) {
      await createAwardPost(
        new NextRequest("https://useazza.tech/api/v1/awards", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "9.9.9.9" },
          body: JSON.stringify({
            templateKey: templates[0].key,
            recipientName: "Kola",
          }),
        })
      );
    }
    const limitedRes = await createAwardPost(
      new NextRequest("https://useazza.tech/api/v1/awards", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "9.9.9.9" },
        body: JSON.stringify({
          templateKey: templates[0].key,
          recipientName: "Kola",
        }),
      })
    );
    expect(limitedRes.status).toBe(429);
    const limitedJson = await limitedRes.json();
    expect(limitedJson.code).toBe("RATE_LIMITED");
  });

  it("tracks active visitors, groups, awards, downloads, and social shares in live stats", async () => {
    const pingRes = await statsPingPost(
      new NextRequest("https://useazza.tech/api/v1/stats/ping", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "4.4.4.4" },
        body: JSON.stringify({ visitorId: "11111111-1111-4111-8111-111111111111" }),
      })
    );
    expect(pingRes.status).toBe(200);

    const groupRes = await createGroupPost(
      new NextRequest("https://useazza.tech/api/v1/groups", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "5.5.5.5" },
        body: JSON.stringify({ name: "Stats Squad", creatorDisplayName: "Zed" }),
      })
    );
    expect(groupRes.status).toBe(201);

    const awardRes = await createAwardPost(
      new NextRequest("https://useazza.tech/api/v1/awards", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "5.5.5.5" },
        body: JSON.stringify({
          templateKey: "biggest-drama-queen",
          recipientName: "Tomi",
        }),
      })
    );
    const { award } = await awardRes.json();

    // Download + Track share
    await awardImageGet(
      new NextRequest(`https://useazza.tech/api/v1/awards/${award.shareSlug}/image?download=1`),
      { params: Promise.resolve({ slug: award.shareSlug }) }
    );
    const trackRes = await awardTrackPost(
      new NextRequest(`https://useazza.tech/api/v1/awards/${award.shareSlug}/track`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ channel: "whatsapp" }),
      }),
      { params: Promise.resolve({ slug: award.shareSlug }) }
    );
    expect(trackRes.status).toBe(200);

    const statsRes = await statsGet();
    expect(statsRes.status).toBe(200);
    const stats = await statsRes.json();
    expect(stats.activeVisitors).toBe(1);
    expect(stats.groupsCreated).toBe(1);
    expect(stats.awardsCreated).toBe(1);
    expect(stats.awardsSharedOrDownloaded).toBe(2);
  });
});
