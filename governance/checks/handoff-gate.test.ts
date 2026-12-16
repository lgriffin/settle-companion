// Tests for Listing 15.1. The story is the one from Thursday, November 18,
// 2027: "match payouts where the provider holds back a reserve".
import { describe, expect, it } from "vitest";
import { mayStartCoding } from "./handoff-gate";
import type { DraftStory } from "./handoff-gate";

const reserveStory: DraftStory = {
  id: "STORY-RESERVE",
  lane: "fast",
  touchesMoney: true,
  assumptions: ["the reserve is one flat amount per payout"],
  requirementIds: [], // on Thursday no requirement stood behind the story
};

// The reserve requirement has no entry in requirements/ yet, so this id is a
// placeholder in a form the traceability check does not read.
const reserveRequirement = "REQ-MAT-RESERVE";

describe("mayStartCoding", () => {
  it("stops a money story that came through the fast lane", () => {
    expect(mayStartCoding(reserveStory)).toEqual({
      allowed: false,
      reason: "money stories go through refinement",
    });
  });

  it("holds a money story in refinement until a person confirms the criteria", () => {
    const refined: DraftStory = { ...reserveStory, lane: "refinement" };
    expect(mayStartCoding(refined)).toEqual({
      allowed: false,
      reason: "waiting for Elena to confirm the criteria",
    });
  });

  it("holds a confirmed money story that names no requirement", () => {
    const confirmed: DraftStory = { ...reserveStory, lane: "refinement", criteriaConfirmedBy: "elena" };
    expect(mayStartCoding(confirmed)).toEqual({
      allowed: false,
      reason: "no requirement id for the tests to cite",
    });
  });

  it("lets a money story start once its criteria are confirmed and it names a requirement", () => {
    const ready: DraftStory = {
      ...reserveStory,
      lane: "refinement",
      criteriaConfirmedBy: "elena",
      requirementIds: [reserveRequirement],
    };
    expect(mayStartCoding(ready)).toEqual({ allowed: true, reason: "confirmed by elena" });
  });

  it("lets a story that does not touch money start, in either lane", () => {
    const logField: DraftStory = { id: "STORY-LOG", lane: "fast", touchesMoney: false, assumptions: [], requirementIds: [] };
    expect(mayStartCoding(logField)).toEqual({ allowed: true, reason: "not a money story; sampled weekly" });
  });
});
