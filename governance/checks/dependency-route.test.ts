// Tests for Listing 3.4. The package names are invented; the book names the
// exclusion zones only by kind (the decimal arithmetic library, the provider
// client, cryptography libraries).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { routeUpdate } from "./dependency-route";
import type { DependencyPolicy } from "./dependency-route";

const policy: DependencyPolicy = {
  exclusionZones: ["example-decimal", "example-provider-client", "example-crypto"],
  exceptionSignedBy: "james",
  exceptionReviewBy: "2026-06-18",
};

describe("routeUpdate", () => {
  it("lets a patch update to build and test tooling merge under the signed exception", () => {
    const update = { packageName: "example-test-runner", bump: "patch", usedIn: "build_and_test" } as const;
    expect(routeUpdate(update, policy, "2026-04-01")).toBe("auto_merge");
  });

  it("still honors the exception on its review date", () => {
    const update = { packageName: "example-test-runner", bump: "patch", usedIn: "build_and_test" } as const;
    expect(routeUpdate(update, policy, "2026-06-18")).toBe("auto_merge");
  });

  it("sends the same update to a person once the exception's review date has passed", () => {
    const update = { packageName: "example-test-runner", bump: "patch", usedIn: "build_and_test" } as const;
    expect(routeUpdate(update, policy, "2026-06-19")).toBe("human_approval");
  });

  it("sends a runtime dependency to a person, even for a patch", () => {
    const update = { packageName: "example-logger", bump: "patch", usedIn: "runtime" } as const;
    expect(routeUpdate(update, policy, "2026-04-01")).toBe("human_approval");
  });

  it("sends a minor update to tooling to a person", () => {
    const update = { packageName: "example-test-runner", bump: "minor", usedIn: "build_and_test" } as const;
    expect(routeUpdate(update, policy, "2026-04-01")).toBe("human_approval");
  });

  it("only opens an issue for an exclusion zone, whatever the update", () => {
    const update = { packageName: "example-decimal", bump: "patch", usedIn: "build_and_test" } as const;
    expect(routeUpdate(update, policy, "2026-04-01")).toBe("issue_only");
  });
});

// Section 3.6: the policy is kept in the dependency agent's entry in
// governance/agents.yaml, so the file and the check are tested together.
describe("routeUpdate with the policy kept in governance/agents.yaml", () => {
  const file = parse(readFileSync(new URL("../agents.yaml", import.meta.url), "utf8"));
  const entry = file.agents.find((agent: { name: string }) => agent.name === "dependency-update-agent");
  const stored: DependencyPolicy = {
    exclusionZones: entry.exclusion_zones,
    exceptionSignedBy: entry.exception_signed_by,
    exceptionReviewBy: entry.exception_review_by,
  };

  it("names James as the signer and carries a review date", () => {
    expect(stored.exceptionSignedBy).toBe("james");
    expect(stored.exceptionReviewBy).toBe("2026-06-18");
  });

  it("routes an exclusion zone to an issue and a tooling patch to auto merge", () => {
    const zone = { packageName: stored.exclusionZones[0], bump: "patch", usedIn: "runtime" } as const;
    const tooling = { packageName: "example-test-runner", bump: "patch", usedIn: "build_and_test" } as const;
    expect(routeUpdate(zone, stored, "2026-04-01")).toBe("issue_only");
    expect(routeUpdate(tooling, stored, "2026-04-01")).toBe("auto_merge");
    expect(routeUpdate(tooling, stored, "2026-06-19")).toBe("human_approval");
  });
});
