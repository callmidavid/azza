import type { DbAdapter } from "@/db";
import { generateDerangement } from "@/lib/assignment-engine";
import {
  generateRecoveryCode,
  generateSecureToken,
  hashForTelemetry,
  hashInviteToken,
  hashRecoveryCode,
  hashSessionToken,
} from "@/lib/crypto";
import { ApiError } from "@/lib/logger";
import {
  createGroupSchema,
  giftRequestSchema,
  isValidUuid,
  joinGroupSchema,
  recoverSessionSchema,
} from "@/lib/validation";

export type GroupStatus = "open" | "locked" | "assigned" | "completed" | "cancelled";

export interface GroupRow {
  id: string;
  name: string;
  status: GroupStatus;
  creator_member_id: string | null;
  currency: string;
  budget_min: number | null;
  budget_max: number | null;
  exchange_at: string | null;
  assigned_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GroupMemberRow {
  id: string;
  group_id: string;
  display_name: string;
  session_token_hash: string;
  status: "active" | "removed";
  joined_at: string;
}

export interface SafeMemberSummary {
  memberId: string;
  displayName: string;
  isHost: boolean;
  isYou: boolean;
  hasSubmittedRequest: boolean;
  joinedAt: string;
}

export interface SafeGroupDashboardDto {
  group: {
    id: string;
    name: string;
    status: GroupStatus;
    currency: string;
    budgetMin: number | null;
    budgetMax: number | null;
    exchangeAt: string | null;
    assignedAt: string | null;
    createdAt: string;
  };
  me: {
    displayName: string;
    isHost: boolean;
    hasSubmittedRequest: boolean;
    joinedAt: string;
  };
  readiness: {
    activeMemberCount: number;
    submittedRequestCount: number;
    minimumMembers: number;
    allRequestsSubmitted: boolean;
    canStart: boolean;
  };
  members: SafeMemberSummary[];
}

export interface SafeGiftRequestDto {
  title: string;
  description: string | null;
  productUrl: string | null;
  imageUrl: string | null;
  preferences: string | null;
  updatedAt: string;
  lockedAt: string | null;
}

/**
 * STRICT SAFE DTO FOR ASSIGNED BUYER:
 * Never includes requester name, requester user/member ID, gift_request ID, or request timestamps.
 */
export interface SafeAssignedGiftDto {
  group: {
    id: string;
    name: string;
    status: GroupStatus;
    currency: string;
    budgetMin: number | null;
    budgetMax: number | null;
    exchangeAt: string | null;
    assignedAt: string | null;
  };
  assignedGift: {
    title: string;
    description: string | null;
    productUrl: string | null;
    imageUrl: string | null;
    preferences: string | null;
  };
}

export async function createGroup(
  db: DbAdapter,
  rawInput: unknown,
  sessionTokenHash: string
): Promise<{
  groupId: string;
  inviteCode: string;
  groupName: string;
  currency: string;
  budgetMin: number | null;
  budgetMax: number | null;
  exchangeAt: string | null;
}> {
  const input = createGroupSchema.parse(rawInput);
  const inviteCode = generateSecureToken(24);
  const inviteTokenHash = hashInviteToken(inviteCode);

  const created = await db.withTransaction(async (tx) => {
    const groupRes = await tx.query<{ id: string }>(
      `INSERT INTO groups (name, invite_token_hash, status, currency, budget_min, budget_max, exchange_at)
       VALUES ($1, $2, 'open', $3, $4, $5, $6)
       RETURNING id`,
      [
        input.name,
        inviteTokenHash,
        input.currency,
        input.budgetMin,
        input.budgetMax,
        input.exchangeAt,
      ]
    );
    const groupId = groupRes.rows[0].id;

    const memberRes = await tx.query<{ id: string }>(
      `INSERT INTO group_members (group_id, display_name, session_token_hash, status)
       VALUES ($1, $2, $3, 'active')
       RETURNING id`,
      [groupId, input.creatorDisplayName, sessionTokenHash]
    );
    const creatorMemberId = memberRes.rows[0].id;

    await tx.query("UPDATE groups SET creator_member_id = $1 WHERE id = $2", [
      creatorMemberId,
      groupId,
    ]);

    await tx.query(
      `INSERT INTO audit_events (event_type, group_id, actor_member_id, metadata)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [
        "group_created",
        groupId,
        creatorMemberId,
        JSON.stringify({
          groupIdHash: hashForTelemetry(groupId),
          currency: input.currency,
          memberCount: 1,
        }),
      ]
    );

    return { groupId };
  });

  return {
    groupId: created.groupId,
    inviteCode,
    groupName: input.name,
    currency: input.currency,
    budgetMin: input.budgetMin,
    budgetMax: input.budgetMax,
    exchangeAt: input.exchangeAt,
  };
}

export async function getInvitePreview(
  db: DbAdapter,
  inviteCode: string,
  sessionToken: string | null
): Promise<{
  groupName: string;
  status: GroupStatus;
  memberCount: number;
  currency: string;
  budgetMin: number | null;
  budgetMax: number | null;
  exchangeAt: string | null;
  alreadyMember: boolean;
  groupId: string | null;
}> {
  if (!inviteCode || inviteCode.length < 16 || inviteCode.length > 128) {
    throw new ApiError(404, "INVITE_NOT_FOUND", "This invitation link is invalid or has expired.");
  }

  const inviteHash = hashInviteToken(inviteCode);
  const groupRes = await db.query<GroupRow>(
    `SELECT id, name, status, currency, budget_min, budget_max, exchange_at
     FROM groups
     WHERE invite_token_hash = $1`,
    [inviteHash]
  );

  if (groupRes.rows.length === 0) {
    throw new ApiError(404, "INVITE_NOT_FOUND", "This invitation link is invalid or has expired.");
  }

  const group = groupRes.rows[0];
  const countRes = await db.query<{ cnt: string }>(
    `SELECT COUNT(*)::text AS cnt FROM group_members WHERE group_id = $1 AND status = 'active'`,
    [group.id]
  );
  const memberCount = Number(countRes.rows[0]?.cnt || 0);

  let alreadyMember = false;
  if (sessionToken) {
    const memberHash = hashSessionToken(sessionToken);
    const memberRes = await db.query<{ id: string }>(
      `SELECT id FROM group_members
       WHERE group_id = $1 AND session_token_hash = $2 AND status = 'active'`,
      [group.id, memberHash]
    );
    alreadyMember = memberRes.rows.length > 0;
  }

  return {
    groupName: group.name,
    status: group.status,
    memberCount,
    currency: group.currency,
    budgetMin: group.budget_min,
    budgetMax: group.budget_max,
    exchangeAt: group.exchange_at,
    alreadyMember,
    groupId: alreadyMember ? group.id : null,
  };
}

export async function joinGroupByInvite(
  db: DbAdapter,
  inviteCode: string,
  rawInput: unknown,
  sessionTokenHash: string
): Promise<{
  groupId: string;
  groupName: string;
  alreadyMember: boolean;
}> {
  if (!inviteCode || inviteCode.length < 16 || inviteCode.length > 128) {
    throw new ApiError(404, "INVITE_NOT_FOUND", "This invitation link is invalid or has expired.");
  }
  const input = joinGroupSchema.parse(rawInput);
  const inviteHash = hashInviteToken(inviteCode);

  return db.withTransaction(async (tx) => {
    const groupRes = await tx.query<GroupRow>(
      `SELECT id, name, status FROM groups WHERE invite_token_hash = $1 FOR UPDATE`,
      [inviteHash]
    );

    if (groupRes.rows.length === 0) {
      throw new ApiError(404, "INVITE_NOT_FOUND", "This invitation link is invalid or has expired.");
    }

    const group = groupRes.rows[0];

    // Check if this session is already an active member
    const existingRes = await tx.query<{ id: string; status: string }>(
      `SELECT id, status FROM group_members WHERE group_id = $1 AND session_token_hash = $2`,
      [group.id, sessionTokenHash]
    );

    if (existingRes.rows.length > 0) {
      if (existingRes.rows[0].status === "active") {
        return {
          groupId: group.id,
          groupName: group.name,
          alreadyMember: true,
        };
      }
      throw new ApiError(
        403,
        "MEMBER_REMOVED",
        "You were removed from this group before the exchange started."
      );
    }

    if (group.status !== "open") {
      throw new ApiError(
        409,
        "GROUP_CLOSED",
        group.status === "cancelled"
          ? "This gift exchange has been cancelled."
          : "This gift exchange has already started and is closed to new members."
      );
    }

    const insertRes = await tx.query<{ id: string }>(
      `INSERT INTO group_members (group_id, display_name, session_token_hash, status)
       VALUES ($1, $2, $3, 'active')
       RETURNING id`,
      [group.id, input.displayName, sessionTokenHash]
    );

    await tx.query(
      `INSERT INTO audit_events (event_type, group_id, actor_member_id, metadata)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [
        "group_joined",
        group.id,
        insertRes.rows[0].id,
        JSON.stringify({ groupIdHash: hashForTelemetry(group.id) }),
      ]
    );

    return {
      groupId: group.id,
      groupName: group.name,
      alreadyMember: false,
    };
  });
}

async function requireActiveMember(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<{ group: GroupRow; member: GroupMemberRow }> {
  if (!isValidUuid(groupId)) {
    throw new ApiError(404, "GROUP_NOT_FOUND", "Group not found.");
  }
  if (!sessionToken) {
    throw new ApiError(401, "SESSION_REQUIRED", "Please open your group invite link to access this group.");
  }

  const tokenHash = hashSessionToken(sessionToken);
  const groupRes = await db.query<GroupRow>(
    `SELECT id, name, status, creator_member_id, currency, budget_min, budget_max, exchange_at, assigned_at, created_at, updated_at
     FROM groups
     WHERE id = $1`,
    [groupId]
  );

  if (groupRes.rows.length === 0) {
    throw new ApiError(404, "GROUP_NOT_FOUND", "Group not found.");
  }

  const memberRes = await db.query<GroupMemberRow>(
    `SELECT id, group_id, display_name, session_token_hash, status, joined_at
     FROM group_members
     WHERE group_id = $1 AND session_token_hash = $2 AND status = 'active'`,
    [groupId, tokenHash]
  );

  if (memberRes.rows.length === 0) {
    throw new ApiError(
      403,
      "MEMBERSHIP_REQUIRED",
      "You do not have an active membership session for this group."
    );
  }

  return { group: groupRes.rows[0], member: memberRes.rows[0] };
}

export async function getGroupDashboard(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<SafeGroupDashboardDto> {
  const { group, member } = await requireActiveMember(db, groupId, sessionToken);

  // Notice we ONLY select member readiness boolean (EXISTS), NEVER gift request titles/contents or assignments.
  const membersRes = await db.query<{
    id: string;
    display_name: string;
    joined_at: string;
    has_request: boolean;
  }>(
    `SELECT
       m.id,
       m.display_name,
       m.joined_at,
       EXISTS (
         SELECT 1 FROM gift_requests gr
         WHERE gr.group_id = m.group_id AND gr.member_id = m.id
       ) AS has_request
     FROM group_members m
     WHERE m.group_id = $1 AND m.status = 'active'
     ORDER BY m.joined_at ASC, m.id ASC`,
    [group.id]
  );

  const members: SafeMemberSummary[] = membersRes.rows.map((row) => ({
    memberId: row.id,
    displayName: row.display_name,
    isHost: row.id === group.creator_member_id,
    isYou: row.id === member.id,
    hasSubmittedRequest: Boolean(row.has_request),
    joinedAt: row.joined_at,
  }));

  const activeMemberCount = members.length;
  const submittedRequestCount = members.filter((m) => m.hasSubmittedRequest).length;
  const allRequestsSubmitted =
    activeMemberCount >= 3 && submittedRequestCount === activeMemberCount;

  const isHost = member.id === group.creator_member_id;

  return {
    group: {
      id: group.id,
      name: group.name,
      status: group.status,
      currency: group.currency,
      budgetMin: group.budget_min,
      budgetMax: group.budget_max,
      exchangeAt: group.exchange_at,
      assignedAt: group.assigned_at,
      createdAt: group.created_at,
    },
    me: {
      displayName: member.display_name,
      isHost,
      hasSubmittedRequest: members.find((m) => m.isYou)?.hasSubmittedRequest ?? false,
      joinedAt: member.joined_at,
    },
    readiness: {
      activeMemberCount,
      submittedRequestCount,
      minimumMembers: 3,
      allRequestsSubmitted,
      canStart: isHost && group.status === "open" && allRequestsSubmitted,
    },
    members,
  };
}

export async function getMyGiftRequest(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<SafeGiftRequestDto | null> {
  const { member } = await requireActiveMember(db, groupId, sessionToken);

  const res = await db.query<{
    title: string;
    description: string | null;
    product_url: string | null;
    image_url: string | null;
    preferences: string | null;
    updated_at: string;
    locked_at: string | null;
  }>(
    `SELECT title, description, product_url, image_url, preferences, updated_at, locked_at
     FROM gift_requests
     WHERE group_id = $1 AND member_id = $2`,
    [groupId, member.id]
  );

  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return {
    title: row.title,
    description: row.description,
    productUrl: row.product_url,
    imageUrl: row.image_url,
    preferences: row.preferences,
    updatedAt: row.updated_at,
    lockedAt: row.locked_at,
  };
}

export async function upsertMyGiftRequest(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null,
  rawInput: unknown
): Promise<SafeGiftRequestDto> {
  const { group, member } = await requireActiveMember(db, groupId, sessionToken);
  const input = giftRequestSchema.parse(rawInput);

  if (group.status !== "open") {
    throw new ApiError(
      409,
      "REQUEST_LOCKED",
      "Gift requests are locked because the exchange has already started or closed."
    );
  }

  return db.withTransaction(async (tx) => {
    const lockedGroupRes = await tx.query<{ status: GroupStatus }>(
      `SELECT status FROM groups WHERE id = $1 FOR UPDATE`,
      [group.id]
    );
    if (lockedGroupRes.rows[0]?.status !== "open") {
      throw new ApiError(
        409,
        "REQUEST_LOCKED",
        "Gift requests are locked because the exchange has already started or closed."
      );
    }

    const res = await tx.query<{
      title: string;
      description: string | null;
      product_url: string | null;
      image_url: string | null;
      preferences: string | null;
      updated_at: string;
      locked_at: string | null;
    }>(
      `INSERT INTO gift_requests (group_id, member_id, title, description, product_url, image_url, preferences)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (group_id, member_id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         product_url = EXCLUDED.product_url,
         image_url = EXCLUDED.image_url,
         preferences = EXCLUDED.preferences,
         updated_at = NOW()
       RETURNING title, description, product_url, image_url, preferences, updated_at, locked_at`,
      [
        group.id,
        member.id,
        input.title,
        input.description,
        input.productUrl,
        input.imageUrl,
        input.preferences,
      ]
    );

    const countsRes = await tx.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt
       FROM gift_requests gr
       JOIN group_members gm ON gm.id = gr.member_id
       WHERE gr.group_id = $1 AND gm.status = 'active'`,
      [group.id]
    );

    await tx.query(
      `INSERT INTO audit_events (event_type, group_id, actor_member_id, metadata)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [
        "gift_request_submitted",
        group.id,
        member.id,
        JSON.stringify({
          groupIdHash: hashForTelemetry(group.id),
          completionCount: Number(countsRes.rows[0]?.cnt || 0),
        }),
      ]
    );

    const row = res.rows[0];
    return {
      title: row.title,
      description: row.description,
      productUrl: row.product_url,
      imageUrl: row.image_url,
      preferences: row.preferences,
      updatedAt: row.updated_at,
      lockedAt: row.locked_at,
    };
  });
}

export async function removeGroupMember(
  db: DbAdapter,
  groupId: string,
  targetMemberId: string,
  sessionToken: string | null
): Promise<{ removedMemberId: string }> {
  if (!isValidUuid(targetMemberId)) {
    throw new ApiError(400, "INVALID_MEMBER", "Invalid participant reference.");
  }

  const { group, member } = await requireActiveMember(db, groupId, sessionToken);

  if (member.id !== group.creator_member_id) {
    throw new ApiError(403, "HOST_REQUIRED", "Only the group host can remove participants.");
  }

  if (targetMemberId === group.creator_member_id) {
    throw new ApiError(400, "CANNOT_REMOVE_HOST", "The group host cannot be removed.");
  }

  return db.withTransaction(async (tx) => {
    const gRes = await tx.query<{ status: GroupStatus }>(
      `SELECT status FROM groups WHERE id = $1 FOR UPDATE`,
      [group.id]
    );
    if (gRes.rows[0]?.status !== "open") {
      throw new ApiError(
        409,
        "GROUP_LOCKED",
        "Participants cannot be removed after the exchange has started."
      );
    }

    const updated = await tx.query<{ id: string }>(
      `UPDATE group_members
       SET status = 'removed'
       WHERE id = $1 AND group_id = $2 AND status = 'active'
       RETURNING id`,
      [targetMemberId, group.id]
    );

    if (updated.rows.length === 0) {
      throw new ApiError(404, "MEMBER_NOT_FOUND", "Participant not found in this group.");
    }

    // Delete any un-assigned gift request from the removed member
    await tx.query(`DELETE FROM gift_requests WHERE group_id = $1 AND member_id = $2`, [
      group.id,
      targetMemberId,
    ]);

    return { removedMemberId: targetMemberId };
  });
}

export async function startGroupExchange(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<{
  status: GroupStatus;
  assignedAt: string;
  alreadyAssigned: boolean;
}> {
  const { group, member } = await requireActiveMember(db, groupId, sessionToken);

  if (member.id !== group.creator_member_id) {
    throw new ApiError(403, "HOST_REQUIRED", "Only the group host can start the gift exchange.");
  }

  return db.withTransaction(async (tx) => {
    const lockedRes = await tx.query<{
      id: string;
      status: GroupStatus;
      assigned_at: string | null;
    }>(`SELECT id, status, assigned_at FROM groups WHERE id = $1 FOR UPDATE`, [group.id]);

    const current = lockedRes.rows[0];
    if (!current) {
      throw new ApiError(404, "GROUP_NOT_FOUND", "Group not found.");
    }

    // Idempotent handling: if already assigned or completed, return existing state without reshuffling
    if (current.status === "assigned" || current.status === "completed") {
      await tx.query(
        `INSERT INTO audit_events (event_type, group_id, actor_member_id, metadata)
         VALUES ($1, $2, $3, $4::jsonb)`,
        [
          "exchange_start_idempotent",
          group.id,
          member.id,
          JSON.stringify({ groupIdHash: hashForTelemetry(group.id) }),
        ]
      );
      return {
        status: current.status,
        assignedAt: current.assigned_at || new Date().toISOString(),
        alreadyAssigned: true,
      };
    }

    if (current.status === "cancelled") {
      throw new ApiError(409, "GROUP_CANCELLED", "A cancelled group cannot be started.");
    }
    if (current.status === "locked") {
      throw new ApiError(409, "ASSIGNMENT_IN_PROGRESS", "Assignment is already in progress.");
    }

    // Lock group row
    await tx.query(`UPDATE groups SET status = 'locked', updated_at = NOW() WHERE id = $1`, [
      group.id,
    ]);

    // Load active members and their submitted requests in stable internal order
    const participantsRes = await tx.query<{
      member_id: string;
      gift_request_id: string | null;
    }>(
      `SELECT m.id AS member_id, gr.id AS gift_request_id
       FROM group_members m
       LEFT JOIN gift_requests gr ON gr.group_id = m.group_id AND gr.member_id = m.id
       WHERE m.group_id = $1 AND m.status = 'active'
       ORDER BY m.id ASC`,
      [group.id]
    );

    if (participantsRes.rows.length < 3) {
      throw new ApiError(
        400,
        "MIN_MEMBERS_REQUIRED",
        "At least 3 participants are required before starting the gift exchange."
      );
    }

    const missingCount = participantsRes.rows.filter((r) => !r.gift_request_id).length;
    if (missingCount > 0) {
      throw new ApiError(
        400,
        "REQUESTS_INCOMPLETE",
        `${missingCount} participant${missingCount === 1 ? " still needs" : "s still need"} to submit a gift request before starting.`
      );
    }

    const validInputs = participantsRes.rows.map((r) => ({
      memberId: r.member_id,
      giftRequestId: r.gift_request_id as string,
    }));

    const assignments = generateDerangement(validInputs);

    for (const a of assignments) {
      await tx.query(
        `INSERT INTO gift_assignments (group_id, buyer_member_id, gift_request_id)
         VALUES ($1, $2, $3)`,
        [group.id, a.buyerMemberId, a.giftRequestId]
      );
    }

    await tx.query(`UPDATE gift_requests SET locked_at = NOW() WHERE group_id = $1`, [group.id]);

    const finalRes = await tx.query<{ assigned_at: string }>(
      `UPDATE groups
       SET status = 'assigned', assigned_at = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING assigned_at`,
      [group.id]
    );

    await tx.query(
      `INSERT INTO audit_events (event_type, group_id, actor_member_id, metadata)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [
        "exchange_started",
        group.id,
        member.id,
        JSON.stringify({
          groupIdHash: hashForTelemetry(group.id),
          memberCount: validInputs.length,
          outcome: "success",
        }),
      ]
    );

    return {
      status: "assigned",
      assignedAt: finalRes.rows[0].assigned_at,
      alreadyAssigned: false,
    };
  });
}

/**
 * Privacy-critical endpoint:
 * Selects ONLY the assigned gift's content fields for the authenticated buyer.
 * Requester member ID, requester display name, and gift request ID are NEVER selected or returned.
 */
export async function getMyAssignedGift(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<SafeAssignedGiftDto> {
  const { group, member } = await requireActiveMember(db, groupId, sessionToken);

  if (group.status !== "assigned" && group.status !== "completed") {
    throw new ApiError(
      409,
      "EXCHANGE_NOT_ASSIGNED",
      "Gifts have not been assigned yet. Wait for the host to start the exchange."
    );
  }

  const res = await db.query<{
    title: string;
    description: string | null;
    product_url: string | null;
    image_url: string | null;
    preferences: string | null;
  }>(
    `SELECT
       gr.title,
       gr.description,
       gr.product_url,
       gr.image_url,
       gr.preferences
     FROM gift_assignments ga
     JOIN gift_requests gr ON gr.id = ga.gift_request_id
     WHERE ga.group_id = $1 AND ga.buyer_member_id = $2`,
    [group.id, member.id]
  );

  if (res.rows.length === 0) {
    throw new ApiError(404, "ASSIGNMENT_NOT_FOUND", "No gift assignment found for your membership.");
  }

  await db.query(
    `INSERT INTO audit_events (event_type, group_id, actor_member_id, metadata)
     VALUES ($1, $2, $3, $4::jsonb)`,
    [
      "assignment_viewed",
      group.id,
      member.id,
      JSON.stringify({ groupIdHash: hashForTelemetry(group.id) }),
    ]
  );

  const gift = res.rows[0];
  return {
    group: {
      id: group.id,
      name: group.name,
      status: group.status,
      currency: group.currency,
      budgetMin: group.budget_min,
      budgetMax: group.budget_max,
      exchangeAt: group.exchange_at,
      assignedAt: group.assigned_at,
    },
    assignedGift: {
      title: gift.title,
      description: gift.description,
      productUrl: gift.product_url,
      imageUrl: gift.image_url,
      preferences: gift.preferences,
    },
  };
}

export async function cancelGroup(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<{ status: GroupStatus }> {
  const { group, member } = await requireActiveMember(db, groupId, sessionToken);

  if (member.id !== group.creator_member_id) {
    throw new ApiError(403, "HOST_REQUIRED", "Only the group host can cancel this group.");
  }

  return db.withTransaction(async (tx) => {
    const lockedRes = await tx.query<{ status: GroupStatus }>(
      `SELECT status FROM groups WHERE id = $1 FOR UPDATE`,
      [group.id]
    );
    const currentStatus = lockedRes.rows[0]?.status;
    if (currentStatus === "cancelled") {
      return { status: "cancelled" as GroupStatus };
    }
    if (currentStatus !== "open") {
      throw new ApiError(
        409,
        "CANNOT_CANCEL_STARTED",
        "An exchange that has already started cannot be cancelled."
      );
    }

    await tx.query(`UPDATE groups SET status = 'cancelled', updated_at = NOW() WHERE id = $1`, [
      group.id,
    ]);

    return { status: "cancelled" as GroupStatus };
  });
}

export async function createOrRotateRecoveryCode(
  db: DbAdapter,
  groupId: string,
  sessionToken: string | null
): Promise<{ recoveryCode: string }> {
  const { member } = await requireActiveMember(db, groupId, sessionToken);
  const code = generateRecoveryCode();
  const codeHash = hashRecoveryCode(code);

  await db.query(
    `UPDATE group_members SET recovery_code_hash = $1 WHERE id = $2 AND group_id = $3`,
    [codeHash, member.id, groupId]
  );

  return { recoveryCode: code };
}

export async function recoverMemberSession(
  db: DbAdapter,
  groupId: string,
  rawInput: unknown,
  newSessionTokenHash: string
): Promise<{ groupId: string; displayName: string }> {
  if (!isValidUuid(groupId)) {
    throw new ApiError(404, "GROUP_NOT_FOUND", "Group not found.");
  }
  const input = recoverSessionSchema.parse(rawInput);
  const codeHash = hashRecoveryCode(input.recoveryCode);

  return db.withTransaction(async (tx) => {
    const res = await tx.query<{ id: string; display_name: string }>(
      `SELECT id, display_name
       FROM group_members
       WHERE group_id = $1 AND recovery_code_hash = $2 AND status = 'active'
       FOR UPDATE`,
      [groupId, codeHash]
    );

    if (res.rows.length === 0) {
      throw new ApiError(
        401,
        "INVALID_RECOVERY_CODE",
        "Invalid or already-used recovery code for this group."
      );
    }

    const target = res.rows[0];
    await tx.query(
      `UPDATE group_members
       SET session_token_hash = $1, recovery_code_hash = NULL
       WHERE id = $2`,
      [newSessionTokenHash, target.id]
    );

    return { groupId, displayName: target.display_name };
  });
}
