// Tests for Listing 15.3: numbers can ask for attention, never for more autonomy.
import { describe, expect, it } from "vitest";
import { boundarySignal } from "./boundary-signal";

describe("boundarySignal", () => {
  it("is steady with November 2027's figures", () => {
    // Rework rate 12 percent; escape rate level with its three-month average.
    const measures = { agent: "settle-coding-agent", reworkRate: 0.12, escapeRate: 0.1, previousEscapeRate: 0.1 };
    expect(boundarySignal(measures)).toEqual({ agent: "settle-coding-agent", signal: "steady", reasons: [] });
  });

  it("asks for attention when the rework rate is above 20 percent", () => {
    const measures = { agent: "settle-coding-agent", reworkRate: 0.25, escapeRate: 0.1, previousEscapeRate: 0.1 };
    expect(boundarySignal(measures)).toEqual({
      agent: "settle-coding-agent",
      signal: "attention",
      reasons: ["rework rate above 20%"],
    });
  });

  it("asks for attention when the defect escape rate has doubled", () => {
    const measures = { agent: "settle-review-agent", reworkRate: 0.05, escapeRate: 0.2, previousEscapeRate: 0.1 };
    expect(boundarySignal(measures).reasons).toEqual(["defect escape rate has doubled"]);
  });

  it("gives both reasons when both thresholds are crossed", () => {
    const measures = { agent: "settle-coding-agent", reworkRate: 0.3, escapeRate: 0.4, previousEscapeRate: 0.1 };
    expect(boundarySignal(measures).reasons).toEqual(["rework rate above 20%", "defect escape rate has doubled"]);
  });

  it("has no result that asks for a wider boundary, however good the numbers", () => {
    const measures = { agent: "settle-coding-agent", reworkRate: 0, escapeRate: 0, previousEscapeRate: 0.1 };
    expect(boundarySignal(measures).signal).toBe("steady");
  });
});
