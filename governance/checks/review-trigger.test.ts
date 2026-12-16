// Tests for Listing 5.4, using the review trigger written in ADR-0001
// (docs/adr/0001-three-services-one-database.md): "Payout-to-dashboard time
// above 30 seconds, or peak above 500 payouts a minute, on 5 days in any 30."
import { describe, expect, it } from "vitest";
import { triggerFired } from "./review-trigger";
import type { DayOfTraffic, ReviewTrigger } from "./review-trigger";

const trigger: ReviewTrigger = {
  adr: "ADR-0001",
  maxPeakPerMinute: 500,
  maxSecondsToDashboard: 30,
  badDaysToFire: 5,
  windowDays: 30,
};

const quiet: DayOfTraffic = { date: "2026-07-01", peakPayoutsPerMinute: 40, slowestSecondsToDashboard: 4 };
const tooBusy: DayOfTraffic = { date: "2026-07-02", peakPayoutsPerMinute: 501, slowestSecondsToDashboard: 4 };
const tooSlow: DayOfTraffic = { date: "2026-07-03", peakPayoutsPerMinute: 40, slowestSecondsToDashboard: 31 };

// A history of `count` copies of one day.
function days(count: number, day: DayOfTraffic): DayOfTraffic[] {
  return Array.from({ length: count }, () => day);
}

describe("triggerFired", () => {
  it("does not fire on four bad days in thirty", () => {
    const history = [...days(26, quiet), ...days(4, tooBusy)];
    expect(triggerFired(trigger, history)).toBe(false);
  });

  it("fires on five bad days in thirty, whether the days were too busy or too slow", () => {
    const history = [...days(25, quiet), ...days(3, tooBusy), ...days(2, tooSlow)];
    expect(triggerFired(trigger, history)).toBe(true);
  });

  it("does not count a day exactly at the limit as bad", () => {
    const atLimit: DayOfTraffic = { date: "2026-07-04", peakPayoutsPerMinute: 500, slowestSecondsToDashboard: 30 };
    expect(triggerFired(trigger, days(30, atLimit))).toBe(false);
  });

  it("ignores a spike that is older than the window", () => {
    // Five bad days, then thirty quiet ones: the bad days have left the window.
    const history = [...days(5, tooBusy), ...days(30, quiet)];
    expect(triggerFired(trigger, history)).toBe(false);
  });
});
