import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createInMemoryTestDb, type DbAdapter } from "@/db";
import { runMigrations, seedAwardTemplates } from "@/db/migrate";
import { generateSecureToken, hashSessionToken } from "@/lib/crypto";
import { resetEnvCacheForTests } from "@/lib/env";
import {
  cancelGroup,
  createGroup,
  createOrRotateRecoveryCode,
  getGroupDashboard,
  getInvitePreview,
  getMyAssignedGift,
  getMyGiftRequest,
  joinGroupByInvite,
  recoverMemberSession,
  removeGroupMember,
  startGroupExchange,
  upsertMyGiftRequest,
} from "@/services/groups";

describe("Secret Gift Exchange integration & privacy", () => {
  let db: DbAdapter;

  beforeEach(async () => {
    resetEnvCacheForTests();
    db = createInMemoryTestDb();
    await runMigrations(db);
    await seedAwardTemplates(db);
  });

  afterEach(async () => {
    await db.close();
  });

  it("runs complete 3-member gift exchange with strict requester privacy", async () => {
    const hostToken = generateSecureToken();
    const friend2Token = generateSecureToken();
    const friend3Token = generateSecureToken();

    const created = await createGroup(
      db,
      {
        name: "Detty December Friends",
        creatorDisplayName: "HostTolu",
        currency: "NGN",
        budgetMin: 15000,
        budgetMax: 30000,
      },
      hashSessionToken(hostToken)
    );

    // Non-member preview exposes safe info only
    const preview = await getInvitePreview(db, created.inviteCode, null);
    expect(preview.groupName).toBe("Detty December Friends");
    expect(preview.memberCount).toBe(1);
    expect(preview.alreadyMember).toBe(false);
    expect(preview.groupId).toBeNull();

    // Friend 2 and Friend 3 join
    await joinGroupByInvite(
      db,
      created.inviteCode,
      { displayName: "FriendAmaka" },
      hashSessionToken(friend2Token)
    );
    await joinGroupByInvite(
      db,
      created.inviteCode,
      { displayName: "FriendKemi" },
      hashSessionToken(friend3Token)
    );

    // Duplicate join with same session does not create duplicate row
    const dupJoin = await joinGroupByInvite(
      db,
      created.inviteCode,
      { displayName: "FriendAmakaAgain" },
      hashSessionToken(friend2Token)
    );
    expect(dupJoin.alreadyMember).toBe(true);

    // Cannot start before all requests are submitted
    await expect(startGroupExchange(db, created.groupId, hostToken)).rejects.toThrow(
      /still need/i
    );

    // Submit 3 distinct gift requests
    const hostWish = "SECRET_HOST_WISH_ZARA_PERFUME";
    const friend2Wish = "SECRET_AMAKA_WISH_MATCHA_SET";
    const friend3Wish = "SECRET_KEMI_WISH_KINDLE_CASE";

    await upsertMyGiftRequest(db, created.groupId, hostToken, {
      title: hostWish,
      preferences: "100ml bottle",
    });
    await upsertMyGiftRequest(db, created.groupId, friend2Token, {
      title: friend2Wish,
      description: "Ceramic bowl and bamboo whisk",
    });
    await upsertMyGiftRequest(db, created.groupId, friend3Token, {
      title: friend3Wish,
      productUrl: "https://example.com/kindle-case",
    });

    // Host dashboard shows readiness, NEVER gift contents or assignments
    const hostDash = await getGroupDashboard(db, created.groupId, hostToken);
    expect(hostDash.readiness.activeMemberCount).toBe(3);
    expect(hostDash.readiness.submittedRequestCount).toBe(3);
    expect(hostDash.readiness.canStart).toBe(true);
    const hostDashJson = JSON.stringify(hostDash);
    expect(hostDashJson).not.toContain(hostWish);
    expect(hostDashJson).not.toContain(friend2Wish);
    expect(hostDashJson).not.toContain(friend3Wish);

    // Non-host cannot start
    await expect(startGroupExchange(db, created.groupId, friend2Token)).rejects.toThrow(
      /Only the group host/i
    );

    // Host starts exchange
    const startResult = await startGroupExchange(db, created.groupId, hostToken);
    expect(startResult.status).toBe("assigned");
    expect(startResult.alreadyAssigned).toBe(false);

    // Retrying start is idempotent and never reshuffles
    const retryResult = await startGroupExchange(db, created.groupId, hostToken);
    expect(retryResult.alreadyAssigned).toBe(true);

    // Participants cannot edit request after assignment lock
    await expect(
      upsertMyGiftRequest(db, created.groupId, friend2Token, { title: "New Wish" })
    ).rejects.toThrow(/locked/i);

    // Each buyer gets ONLY one other person's gift request, and zero requester identity
    const buyerAssignments = await Promise.all([
      getMyAssignedGift(db, created.groupId, hostToken),
      getMyAssignedGift(db, created.groupId, friend2Token),
      getMyAssignedGift(db, created.groupId, friend3Token),
    ]);

    expect(buyerAssignments[0].assignedGift.title).not.toBe(hostWish);
    expect(buyerAssignments[1].assignedGift.title).not.toBe(friend2Wish);
    expect(buyerAssignments[2].assignedGift.title).not.toBe(friend3Wish);

    const allAssignedTitles = buyerAssignments.map((b) => b.assignedGift.title).sort();
    expect(allAssignedTitles).toEqual([friend2Wish, friend3Wish, hostWish].sort());

    // Privacy leakage assertions: no member names, member IDs, or request IDs in buyer DTO
    const allMemberIds = hostDash.members.map((m) => m.memberId);
    for (const dto of buyerAssignments) {
      const serialized = JSON.stringify(dto);
      expect(serialized).not.toContain("HostTolu");
      expect(serialized).not.toContain("FriendAmaka");
      expect(serialized).not.toContain("FriendKemi");
      for (const memberId of allMemberIds) {
        expect(serialized).not.toContain(memberId);
      }
      expect(Object.keys(dto.assignedGift).sort()).toEqual([
        "description",
        "imageUrl",
        "preferences",
        "productUrl",
        "title",
      ]);
    }

    // New visitor cannot join after assignment
    const lateToken = generateSecureToken();
    await expect(
      joinGroupByInvite(
        db,
        created.inviteCode,
        { displayName: "LateVisitor" },
        hashSessionToken(lateToken)
      )
    ).rejects.toThrow(/already started/i);
  });

  it("handles concurrent start calls safely with exactly one assignment set", async () => {
    const tokens = [generateSecureToken(), generateSecureToken(), generateSecureToken()];
    const created = await createGroup(
      db,
      { name: "Concurrency Crew", creatorDisplayName: "Host" },
      hashSessionToken(tokens[0])
    );

    await joinGroupByInvite(db, created.inviteCode, { displayName: "P2" }, hashSessionToken(tokens[1]));
    await joinGroupByInvite(db, created.inviteCode, { displayName: "P3" }, hashSessionToken(tokens[2]));

    await upsertMyGiftRequest(db, created.groupId, tokens[0], { title: "Gift One" });
    await upsertMyGiftRequest(db, created.groupId, tokens[1], { title: "Gift Two" });
    await upsertMyGiftRequest(db, created.groupId, tokens[2], { title: "Gift Three" });

    const results = await Promise.all([
      startGroupExchange(db, created.groupId, tokens[0]),
      startGroupExchange(db, created.groupId, tokens[0]),
    ]);

    expect(results.some((r) => !r.alreadyAssigned)).toBe(true);
    expect(results.every((r) => r.status === "assigned")).toBe(true);

    const rows = await db.query<{ cnt: string }>(
      "SELECT COUNT(*)::text AS cnt FROM gift_assignments WHERE group_id = $1",
      [created.groupId]
    );
    expect(Number(rows.rows[0].cnt)).toBe(3);
  });

  it("enforces minimum 3 members, member removal before lock, cancellation, and recovery", async () => {
    const t1 = generateSecureToken();
    const t2 = generateSecureToken();
    const t3 = generateSecureToken();

    const created = await createGroup(
      db,
      { name: "Small Group", creatorDisplayName: "Host" },
      hashSessionToken(t1)
    );
    await joinGroupByInvite(db, created.inviteCode, { displayName: "Two" }, hashSessionToken(t2));
    await upsertMyGiftRequest(db, created.groupId, t1, { title: "Gift A" });
    await upsertMyGiftRequest(db, created.groupId, t2, { title: "Gift B" });

    // Only 2 members => rejected
    await expect(startGroupExchange(db, created.groupId, t1)).rejects.toThrow(/At least 3/i);

    // Join 3rd, then remove 3rd before lock
    await joinGroupByInvite(db, created.inviteCode, { displayName: "Three" }, hashSessionToken(t3));
    const dash = await getGroupDashboard(db, created.groupId, t1);
    const threeMember = dash.members.find((m) => m.displayName === "Three")!;
    await removeGroupMember(db, created.groupId, threeMember.memberId, t1);

    await expect(getMyGiftRequest(db, created.groupId, t3)).rejects.toThrow(/active membership/i);

    // Session recovery rotates session token and revokes old one
    const { recoveryCode } = await createOrRotateRecoveryCode(db, created.groupId, t2);
    const newT2 = generateSecureToken();
    await recoverMemberSession(
      db,
      created.groupId,
      { recoveryCode },
      hashSessionToken(newT2)
    );
    await expect(getGroupDashboard(db, created.groupId, t2)).rejects.toThrow(/active membership/i);
    const recoveredDash = await getGroupDashboard(db, created.groupId, newT2);
    expect(recoveredDash.me.displayName).toBe("Two");

    // Host cancels open group
    const cancelled = await cancelGroup(db, created.groupId, t1);
    expect(cancelled.status).toBe("cancelled");
  });
});
