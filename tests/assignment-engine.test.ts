import { describe, expect, it } from "vitest";
import {
  assertValidDerangement,
  generateDerangement,
  type AssignmentInputMember,
} from "@/lib/assignment-engine";

function makeParticipants(count: number): AssignmentInputMember[] {
  return Array.from({ length: count }, (_, i) => ({
    memberId: `member-${String(i + 1).padStart(3, "0")}`,
    giftRequestId: `request-${String(i + 1).padStart(3, "0")}`,
  }));
}

function makeSeededRng(seed: number) {
  let s = seed >>> 0;
  return (maxExclusive: number) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return Math.floor((s / 4294967296) * maxExclusive);
  };
}

describe("generateDerangement", () => {
  it.each([3, 4, 5, 10, 50, 100])(
    "produces a valid bijection with zero self-assignments for n=%i",
    (n) => {
      const participants = makeParticipants(n);
      const assignments = generateDerangement(participants);
      expect(assignments).toHaveLength(n);
      assertValidDerangement(participants, assignments);
    }
  );

  it("is deterministic under a seeded RNG", () => {
    const participants = makeParticipants(12);
    const runA = generateDerangement(participants, makeSeededRng(42));
    const runB = generateDerangement(participants, makeSeededRng(42));
    expect(runA).toEqual(runB);
    assertValidDerangement(participants, runA);
  });

  it("uses cyclic-shift fallback cleanly when rejection retries are exhausted", () => {
    const participants = makeParticipants(5);
    // maxRetries = 0 forces immediate cyclic-shift fallback
    const assignments = generateDerangement(participants, makeSeededRng(999), 0);
    expect(assignments).toHaveLength(5);
    assertValidDerangement(participants, assignments);
  });

  it("rejects fewer than 3 participants", () => {
    expect(() => generateDerangement(makeParticipants(0))).toThrow(/minimum of 3/i);
    expect(() => generateDerangement(makeParticipants(2))).toThrow(/minimum of 3/i);
  });

  it("rejects missing request IDs and duplicate members", () => {
    expect(() =>
      generateDerangement([
        { memberId: "m1", giftRequestId: "r1" },
        { memberId: "m2", giftRequestId: "" },
        { memberId: "m3", giftRequestId: "r3" },
      ])
    ).toThrow(/valid submitted gift request/i);

    expect(() =>
      generateDerangement([
        { memberId: "m1", giftRequestId: "r1" },
        { memberId: "m1", giftRequestId: "r2" },
        { memberId: "m3", giftRequestId: "r3" },
      ])
    ).toThrow(/Duplicate participant/i);
  });
});
