// Tests for Listing 3.2, run against the real governance/agents.yaml
// (Listing 3.1), so the file and the check are tested together.
import { describe, expect, it } from "vitest";
import { boundaryViolations } from "./agent-boundary";
import { loadAgentPolicy } from "./load-policy";

const codingAgent = loadAgentPolicy("settle-coding-agent");

describe("boundaryViolations for the coding agent", () => {
  it("passes a change that stays inside services/", () => {
    expect(boundaryViolations(codingAgent, ["services/matching/allocate.ts"])).toEqual([]);
  });

  it("fails a change to packages/money and names the constraint owner", () => {
    expect(boundaryViolations(codingAgent, ["packages/money/index.ts"])).toEqual([
      "packages/money/index.ts is outside the boundary of settle-coding-agent. Constraint owner: sarah",
    ]);
  });

  it("fails a change to governance/, so an agent cannot widen its own boundary", () => {
    const violations = boundaryViolations(codingAgent, ["governance/agents.yaml"]);
    expect(violations.length).toBe(1);
  });

  it("fails a path nobody has said yes to", () => {
    const violations = boundaryViolations(codingAgent, ["README.md"]);
    expect(violations.length).toBe(1);
  });

  it("fails a change of six files, because the limit is five", () => {
    const sixFiles = ["a", "b", "c", "d", "e", "f"].map((name) => `services/dashboard/${name}.ts`);
    expect(boundaryViolations(codingAgent, sixFiles)).toEqual([
      "6 files changed; the limit is 5. Constraint owner: sarah",
    ]);
  });

  it("keeps an exclusion closed even when mayWrite is widened later", () => {
    const widened = { ...codingAgent, mayWrite: ["services/**", "packages/**"] };
    expect(boundaryViolations(widened, ["packages/money/index.ts"]).length).toBe(1);
    expect(boundaryViolations(widened, ["packages/retry/index.ts"])).toEqual([]);
  });
});
