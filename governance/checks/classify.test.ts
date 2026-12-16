// Tests for Listing 7.3. The examples are the ones Chapter 7 gives in prose
// under Listing 7.2. The last group checks the paths written inline in
// classify.ts against governance/review-tiers.yaml, so the two cannot drift.
import { describe, expect, it } from "vitest";
import { classify } from "./classify";
import type { Change } from "./classify";
import { loadTierPolicy } from "./load-policy";

function change(files: string[], overrides: Partial<Change> = {}): Change {
  return { files, linesChanged: 20, author: "human", devToolingPatch: false, ...overrides };
}

describe("classify", () => {
  it("puts a human-written documentation fix in Tier 1", () => {
    expect(classify(change(["docs/runbook.md"]))).toBe("tier_1");
  });

  it("puts an architecture decision record in Tier 2: design decisions still get a reader", () => {
    expect(classify(change(["docs/adr/0002-second-provider.md"]))).toBe("tier_2");
  });

  it("puts a 600-line change to the dashboard in Tier 3", () => {
    expect(classify(change(["services/dashboard/screens/payouts.ts"], { linesChanged: 600 }))).toBe("tier_3");
  });

  it("gives a path nobody thought of a human by default", () => {
    expect(classify(change(["scripts/one-off.ts"]))).toBe("tier_2");
  });

  it("lets one critical file outweigh any number of safe ones", () => {
    const files = ["docs/a.md", "docs/b.md", "docs/c.md", "services/matching/allocate.ts"];
    expect(classify(change(files))).toBe("tier_3");
  });

  it("loses Tier 1 as soon as one file is not documentation", () => {
    expect(classify(change(["docs/a.md", "services/dashboard/routes.ts"]))).toBe("tier_2");
  });

  it("gives a change that lists no files a human, not Tier 1", () => {
    // every() is true of an empty list, so without its own rule an empty
    // change would pass the documentation test. Source: Listing 7.2's last
    // line, "anything no rule names gets a human".
    expect(classify(change([]))).toBe("tier_2");
    expect(classify(change([], { author: "dependency-update-agent", devToolingPatch: true }))).toBe("tier_2");
  });

  it("still sends a change that lists no files to Tier 3 when it is 500 lines or more", () => {
    expect(classify(change([], { linesChanged: 500 }))).toBe("tier_3");
  });

  it("puts regenerated code in Tier 1", () => {
    expect(classify(change(["services/dashboard/generated/client.ts"]))).toBe("tier_1");
  });

  it("puts the dependency-update agent's dev-tooling patch in Tier 1", () => {
    const patch = change(["package.json", "package-lock.json"], {
      author: "dependency-update-agent",
      devToolingPatch: true,
    });
    expect(classify(patch)).toBe("tier_1");
  });

  it("gives the same package files a human when the update is not a dev-tooling patch", () => {
    const update = change(["package.json", "package-lock.json"], {
      author: "dependency-update-agent",
      devToolingPatch: false,
    });
    expect(classify(update)).toBe("tier_2");
  });

  it("gives the same package files a human when anyone else changes them", () => {
    const edit = change(["package.json"], { author: "settle-coding-agent", devToolingPatch: true });
    expect(classify(edit)).toBe("tier_2");
  });
});

describe("classify agrees with governance/review-tiers.yaml", () => {
  const policy = loadTierPolicy();

  it("puts a file under every tier_3 path of the policy file in Tier 3", () => {
    expect(policy.tier3Paths.length).toBe(5);
    for (const pattern of policy.tier3Paths) {
      const file = pattern.replace("**", "some-file.ts");
      expect(classify(change([file])), file).toBe("tier_3");
    }
  });

  it("uses the policy file's size limit for Tier 3", () => {
    const safeFile = ["services/dashboard/screens/payouts.ts"];
    const limit = policy.tier3LinesChangedAtLeast;
    expect(limit).toBe(500);
    expect(classify(change(safeFile, { linesChanged: limit }))).toBe("tier_3");
    expect(classify(change(safeFile, { linesChanged: limit - 1 }))).toBe("tier_2");
  });

  it("falls through to the policy file's default tier", () => {
    expect(policy.defaultTier).toBe("tier_2");
  });
});
