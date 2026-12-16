// Tests for Listing 13.1: survival means reaching production and lasting
// 30 days past the merge.
import { describe, expect, it } from "vitest";
import { survivalRate, survived } from "./survival";
import type { ChangeRecord } from "./survival";

const asOf = new Date("2027-07-05T00:00:00Z");

function daysBefore(days: number): Date {
  return new Date(asOf.getTime() - days * 24 * 60 * 60 * 1000);
}

// An agent change merged 60 days ago and in production a day later.
const settled: ChangeRecord = {
  openedBy: "agent",
  state: "merged",
  mergedAt: daysBefore(60),
  inProductionAt: daysBefore(59),
};

describe("survived", () => {
  it("is true for a change in production that was never reworked", () => {
    expect(survived(settled)).toBe(true);
  });

  it("is false for a change reworked 10 days after its merge", () => {
    expect(survived({ ...settled, reworkedAt: daysBefore(50) })).toBe(false);
  });

  it("is true for a change reworked 45 days after its merge, outside the window", () => {
    expect(survived({ ...settled, reworkedAt: daysBefore(15) })).toBe(true);
  });

  it("is false for a merged change the canary rolled back before production", () => {
    expect(survived({ openedBy: "agent", state: "merged", mergedAt: daysBefore(60) })).toBe(false);
  });
});

describe("survivalRate", () => {
  it("is the share of judged agent pull requests that survived", () => {
    const changes: ChangeRecord[] = [
      settled, // survived
      { ...settled, reworkedAt: daysBefore(50) }, // reworked inside 30 days
      { openedBy: "agent", state: "closed" }, // shut without merging: judged, did not survive
      { ...settled, mergedAt: daysBefore(5), inProductionAt: daysBefore(4) }, // too recent: left out
      { ...settled, openedBy: "human" }, // not agent-opened: left out
      { openedBy: "agent", state: "open" }, // still open: left out
    ];
    // Three judged, one survived.
    expect(survivalRate(changes, asOf)).toBeCloseTo(1 / 3, 10);
  });

  it("is zero, not a division by zero, when nothing can be judged yet", () => {
    expect(survivalRate([], asOf)).toBe(0);
  });
});
