// Tests for Listing 11.5: which agent-closed incidents a person must investigate.
import { describe, expect, it } from "vitest";
import { reasonsToInvestigate } from "./investigation-rule";
import type { ClosedIncident } from "./investigation-rule";

const routine: ClosedIncident = {
  id: "INC-0100",
  closedBy: "agent",
  customerImpact: false,
  sameSymptomLast30Days: 0,
  deployedInLast24Hours: false,
  agentOverridden: false,
};

describe("reasonsToInvestigate", () => {
  it("requires no investigation for a first-time incident the agent closed with no customer impact", () => {
    expect(reasonsToInvestigate(routine)).toEqual([]);
  });

  it("requires one whenever a person was paged", () => {
    expect(reasonsToInvestigate({ ...routine, closedBy: "human" })).toEqual(["a person was paged"]);
  });

  it("requires one when the symptom has been seen before, even if the agent fixed it again", () => {
    // INC-0031 and INC-0039: different causes, the same symptom, the same remedy.
    expect(reasonsToInvestigate({ ...routine, id: "INC-0039", sameSymptomLast30Days: 1 })).toEqual([
      "this symptom has been seen before",
    ]);
  });

  it("lists every reason that applies", () => {
    const worst: ClosedIncident = {
      id: "INC-0101",
      closedBy: "human",
      customerImpact: true,
      sameSymptomLast30Days: 2,
      deployedInLast24Hours: true,
      agentOverridden: true,
    };
    expect(reasonsToInvestigate(worst)).toEqual([
      "a person was paged",
      "customers were affected",
      "this symptom has been seen before",
      "the service changed in the last 24 hours",
      "the on-call engineer overrode the agent",
    ]);
  });
});
