// Tests for Listing 9.5. Lead time is every minute; cycle time is the active
// minutes; the activity ratio is one over the other. All sums are by hand.
import { describe, expect, it } from "vitest";
import { measureFlow } from "./measure-flow";
import type { Interval } from "./measure-flow";

// An interval that starts `startMinute` minutes after 9:00 and lasts `length` minutes.
function interval(what: string, kind: Interval["kind"], startMinute: number, length: number): Interval {
  const nine = new Date("2026-06-23T09:00:00Z").getTime();
  return {
    what,
    kind,
    start: new Date(nine + startMinute * 60000),
    end: new Date(nine + (startMinute + length) * 60000),
  };
}

describe("measureFlow", () => {
  it("counts every minute as lead time and only active minutes as cycle time", () => {
    const intervals = [
      interval("waiting for a runner", "waiting", 0, 60),
      interval("pipeline run", "active", 60, 44),
      interval("waiting for review", "waiting", 104, 90),
      interval("review", "active", 194, 6),
    ];
    // Lead time: 60 + 44 + 90 + 6 = 200 minutes. Cycle time: 44 + 6 = 50.
    // Activity ratio over the pull request lead time: 50 / 200 = 0.25.
    expect(measureFlow(intervals)).toEqual({ leadTimeMinutes: 200, cycleTimeMinutes: 50, activityRatio: 0.25 });
  });

  it("returns zeros for a pull request with no intervals", () => {
    expect(measureFlow([])).toEqual({ leadTimeMinutes: 0, cycleTimeMinutes: 0, activityRatio: 0 });
  });
});
