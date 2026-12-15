import { randomInt } from "node:crypto";

export interface AssignmentInputMember {
  memberId: string;
  giftRequestId: string;
}

export interface GeneratedAssignment {
  buyerMemberId: string;
  giftRequestId: string;
}

export type RngIntFn = (maxExclusive: number) => number;

/**
 * Cryptographically secure uniform random integer in [0, maxExclusive).
 */
export const csprngInt: RngIntFn = (maxExclusive: number): number => {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error(`Invalid maxExclusive for csprngInt: ${maxExclusive}`);
  }
  return randomInt(0, maxExclusive);
};

/**
 * Generates a guaranteed one-to-one derangement where:
 * - Every active participant is assigned exactly one gift request
 * - Every gift request is assigned to exactly one buyer
 * - No participant is ever assigned their own gift request
 *
 * Uses Fisher-Yates shuffle with bounded rejection sampling, followed by
 * a randomized non-zero cyclic-shift fallback to guarantee termination for all n >= 3.
 */
export function generateDerangement(
  participants: readonly AssignmentInputMember[],
  rngInt: RngIntFn = csprngInt,
  maxRetries = 64
): GeneratedAssignment[] {
  const n = participants.length;
  if (n < 3) {
    throw new Error("A minimum of 3 participants is required to start a gift exchange.");
  }

  const seenMembers = new Set<string>();
  const seenRequests = new Set<string>();
  for (const p of participants) {
    if (!p.memberId || !p.giftRequestId) {
      throw new Error("Every active participant must have a valid submitted gift request.");
    }
    if (seenMembers.has(p.memberId)) {
      throw new Error("Duplicate participant in assignment input.");
    }
    if (seenRequests.has(p.giftRequestId)) {
      throw new Error("Duplicate gift request in assignment input.");
    }
    seenMembers.add(p.memberId);
    seenRequests.add(p.giftRequestId);
  }

  // Sort deterministically internally so input ordering cannot leak assignment info
  const ordered = [...participants].sort((a, b) => a.memberId.localeCompare(b.memberId));
  const indices = Array.from({ length: n }, (_, i) => i);

  // Attempt pure uniform random permutation via Fisher-Yates
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const perm = [...indices];
    for (let i = n - 1; i > 0; i--) {
      const j = rngInt(i + 1);
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }

    let hasFixedPoint = false;
    for (let i = 0; i < n; i++) {
      if (perm[i] === i) {
        hasFixedPoint = true;
        break;
      }
    }

    if (!hasFixedPoint) {
      return verifyAndBuildAssignments(ordered, perm);
    }
  }

  // Guaranteed derangement fallback:
  // Randomly shuffle participants, then apply a random non-zero cyclic shift k in [1, n - 1].
  const shuffled = [...ordered];
  for (let i = n - 1; i > 0; i--) {
    const j = rngInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const shift = 1 + rngInt(n - 1);

  const result: GeneratedAssignment[] = [];
  for (let i = 0; i < n; i++) {
    const targetIdx = (i + shift) % n;
    result.push({
      buyerMemberId: shuffled[i].memberId,
      giftRequestId: shuffled[targetIdx].giftRequestId,
    });
  }

  assertValidDerangement(ordered, result);
  return result;
}

function verifyAndBuildAssignments(
  ordered: readonly AssignmentInputMember[],
  perm: readonly number[]
): GeneratedAssignment[] {
  const result = ordered.map((buyer, idx) => ({
    buyerMemberId: buyer.memberId,
    giftRequestId: ordered[perm[idx]].giftRequestId,
  }));
  assertValidDerangement(ordered, result);
  return result;
}

/**
 * Defense-in-depth invariant check before database persistence.
 */
export function assertValidDerangement(
  participants: readonly AssignmentInputMember[],
  assignments: readonly GeneratedAssignment[]
): void {
  const n = participants.length;
  if (assignments.length !== n) {
    throw new Error("Assignment count mismatch.");
  }

  const ownRequestByMember = new Map<string, string>();
  const validRequests = new Set<string>();
  for (const p of participants) {
    ownRequestByMember.set(p.memberId, p.giftRequestId);
    validRequests.add(p.giftRequestId);
  }

  const buyers = new Set<string>();
  const assignedRequests = new Set<string>();

  for (const a of assignments) {
    const ownReq = ownRequestByMember.get(a.buyerMemberId);
    if (!ownReq) {
      throw new Error("Assignment references unknown buyer.");
    }
    if (!validRequests.has(a.giftRequestId)) {
      throw new Error("Assignment references unknown gift request.");
    }
    if (a.giftRequestId === ownReq) {
      throw new Error("Integrity violation: self-assignment detected.");
    }
    if (buyers.has(a.buyerMemberId)) {
      throw new Error("Integrity violation: duplicate buyer detected.");
    }
    if (assignedRequests.has(a.giftRequestId)) {
      throw new Error("Integrity violation: duplicate gift request detected.");
    }
    buyers.add(a.buyerMemberId);
    assignedRequests.add(a.giftRequestId);
  }

  if (buyers.size !== n || assignedRequests.size !== n) {
    throw new Error("Integrity violation: incomplete bijection.");
  }
}
