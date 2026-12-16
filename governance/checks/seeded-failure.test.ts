// governance/checks/seeded-failure.test.ts
// Listing 3.3. The seeded failure of Section 3.6 in its smallest form: hand the boundary
// check (Listing 3.2) a change with a known defect and confirm it is refused.
import { expect, it } from "vitest";
import { boundaryViolations } from "./agent-boundary";
import { loadAgentPolicy } from "./load-policy";

// The failure we fear: the coding agent changes how money is rounded.
const seededChange = ["services/matching/allocate.ts", "packages/money/index.ts"];

it("catches a seeded change to the money package", () => {
  const policy = loadAgentPolicy("settle-coding-agent");
  const caught = boundaryViolations(policy, seededChange);
  expect(caught.length).toBe(1); // zero would be a finding about the gate
});
