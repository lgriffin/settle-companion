// Tests for Listing 11.3: every rule is a reason to stop.
import { describe, expect, it } from "vitest";
import { decide } from "./remediation-gate";
import type { ProposedAction } from "./remediation-gate";

const quietNight: ProposedAction = {
  action: "scale_out",
  attemptsSoFar: 0,
  migrationRunning: false,
  sameSymptomLast30Days: 0,
};

describe("decide", () => {
  it("lets the agent act when no reason to stop applies", () => {
    expect(decide(quietNight)).toEqual({ act: true, reason: "preconditions hold" });
  });

  it("stops on Tuesday's inputs: the service was deployed twelve hours earlier", () => {
    const tuesday: ProposedAction = {
      ...quietNight,
      recentDeployment: {
        service: "matching-engine",
        version: "1.12.1",
        deployedAt: new Date("2026-11-23T14:32:00Z"),
        summary: "new query path for the overnight batch",
      },
    };
    expect(decide(tuesday)).toEqual({ act: false, reason: "1.12.1 was deployed in the last 24 hours" });
  });

  it("stops while a migration is running, the lesson of the Friday in staging", () => {
    const friday: ProposedAction = { ...quietNight, action: "restart_pod", migrationRunning: true };
    expect(decide(friday)).toEqual({ act: false, reason: "a migration is running" });
  });

  it("stops the third time the same symptom appears in 30 days", () => {
    expect(decide({ ...quietNight, sameSymptomLast30Days: 2 })).toEqual({
      act: false,
      reason: "third time this symptom in 30 days",
    });
  });

  it("allows two restarts and stops the third", () => {
    expect(decide({ ...quietNight, action: "restart_pod", attemptsSoFar: 1 }).act).toBe(true);
    expect(decide({ ...quietNight, action: "restart_pod", attemptsSoFar: 2 })).toEqual({
      act: false,
      reason: "attempt limit reached",
    });
  });

  it("allows one scale-out and stops the second", () => {
    expect(decide({ ...quietNight, attemptsSoFar: 1 })).toEqual({ act: false, reason: "attempt limit reached" });
  });
});
