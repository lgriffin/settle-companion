// Tests for Listing 14.2: the record is complete, and owned by a person.
import { describe, expect, it } from "vitest";
import { provenanceProblems } from "./check";
import type { Provenance } from "./check";

const people = ["elena", "james", "sarah", "marcus", "priya"];

const reviewed: Provenance = {
  files: ["services/matching/matcher.ts", "services/matching/allocate.ts"],
  promptFile: ".provenance/prompts/2027-10-05-matcher.md",
  decision: "human-review",
  decisionOwner: "marcus",
  reviewers: ["marcus", "priya"],
};

describe("provenanceProblems", () => {
  it("finds nothing wrong with a reviewed change whose manifest names every file", () => {
    expect(provenanceProblems(["services/matching/matcher.ts"], [reviewed], people)).toEqual([]);
  });

  it("reports a changed file that no manifest names", () => {
    expect(provenanceProblems(["services/matching/fees.ts"], [reviewed], people)).toEqual([
      "services/matching/fees.ts: no manifest names this file",
    ]);
  });

  it("does not accept an agent as the owner of the decision", () => {
    const owned = { ...reviewed, decisionOwner: "settle-coding-agent" };
    expect(provenanceProblems([], [owned], people)).toEqual([
      'decision owner "settle-coding-agent" is not a person',
    ]);
  });

  it("reports a claimed human review with no reviewer, and a missing prompt", () => {
    const hollow = { ...reviewed, promptFile: "", reviewers: [] };
    expect(provenanceProblems([], [hollow], people)).toEqual([
      "intent missing: no prompt file",
      "human review claimed, but no reviewer recorded",
    ]);
  });

  it("accepts a change passed under a written rule only when the rule is cited", () => {
    const underRule: Provenance = {
      files: ["docs/runbook.md"],
      promptFile: ".provenance/prompts/2027-10-05-docs.md",
      decision: "written-rule",
      decisionOwner: "james",
      reviewers: [],
    };
    expect(provenanceProblems([], [underRule], people)).toEqual([
      "passed under a rule, but the rule is not cited",
    ]);
    const cited = { ...underRule, ruleRef: "governance/review-tiers.yaml#docs" };
    expect(provenanceProblems([], [cited], people)).toEqual([]);
  });
});
