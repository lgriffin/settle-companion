// Tests for Listing 9.3, with the rule's numbers read from governance/scope.yaml:
// agent work pauses when main is below 90% green over a rolling 48 hours.
import { describe, expect, it } from "vitest";
import { loadFlowLimits } from "../../governance/checks/load-policy";
import { checkBuildStability } from "./build-stability";
import type { BuildResult } from "./build-stability";

const limits = loadFlowLimits();
const now = new Date("2026-06-25T18:00:00Z"); // Thursday, June 25, 2026

// A build that finished `hoursAgo` hours before `now`.
function build(hoursAgo: number, passed: boolean): BuildResult {
  return { finishedAt: new Date(now.getTime() - hoursAgo * 60 * 60 * 1000), passed };
}

function check(builds: BuildResult[]) {
  return checkBuildStability(builds, now, limits.mainMinSuccessRate, limits.mainWindowHours);
}

describe("checkBuildStability", () => {
  it("reads 90 percent over 48 hours from governance/scope.yaml", () => {
    expect(limits.mainMinSuccessRate).toBe(0.9);
    expect(limits.mainWindowHours).toBe(48);
  });

  it("pauses agents when main failed four of its last twelve builds", () => {
    // Thursday, June 25: main fails four times in six hours. 8 of 12 is 67 percent.
    const builds = [
      ...[40, 36, 32, 28, 24, 20, 16, 12].map((hoursAgo) => build(hoursAgo, true)),
      ...[5, 4, 2, 1].map((hoursAgo) => build(hoursAgo, false)),
    ];
    expect(check(builds)).toEqual({ pauseAgents: true, reason: "main passed 8 of 12 builds in 48 hours" });
  });

  it("does not pause when eleven of twelve builds passed", () => {
    // 11 of 12 is 92 percent, above the 90 percent rule.
    const builds = [
      ...[44, 40, 36, 32, 28, 24, 20, 16, 12, 8, 4].map((hoursAgo) => build(hoursAgo, true)),
      build(1, false),
    ];
    expect(check(builds)).toEqual({ pauseAgents: false, reason: "main is stable" });
  });

  it("ignores failures older than the window", () => {
    const builds = [build(72, false), build(60, false), build(50, false), build(10, true)];
    expect(check(builds)).toEqual({ pauseAgents: false, reason: "main is stable" });
  });

  it("does not pause, or divide by zero, when main has no builds in the window", () => {
    expect(check([])).toEqual({ pauseAgents: false, reason: "no builds on main in the window" });
  });
});
