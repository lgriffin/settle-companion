// Tests for Listing 12.2: the sweep reports, and a person decides.
import { describe, expect, it } from "vitest";
import { findOrphanedTests } from "./orphaned-tests";

describe("findOrphanedTests", () => {
  it("reports nothing when every test file still has its source file", () => {
    const tests = ["services/matching/fees.test.ts"];
    const sources = ["services/matching/fees.ts"];
    expect(findOrphanedTests(tests, sources, [])).toEqual([]);
  });

  it("reports a test whose source file is gone, and leaves the decision empty", () => {
    const tests = ["services/matching/fees.test.ts", "services/matching/strategy.test.ts"];
    const sources = ["services/matching/fees.ts"];

    const findings = findOrphanedTests(tests, sources, []);

    expect(findings).toEqual([
      {
        kind: "orphaned_test",
        path: "services/matching/strategy.test.ts",
        reason: "no source file at services/matching/strategy.ts",
      },
    ]);
    expect(findings[0].decision).toBeUndefined();
  });

  // The book's own test files: a word between the name and ".test.ts" says
  // what kind of test it is, and the source is still the file before the first dot.
  it("does not report property, integration, requirement or quarantined tests of a live source file", () => {
    const tests = [
      "services/matching/matcher.test.ts",
      "services/matching/matcher.properties.test.ts",
      "services/matching/matcher.confirmed-properties.test.ts",
      "services/ingestion/handler.integration.test.ts",
      "services/ingestion/handler.quarantine.test.ts",
      "history/first-slice/handler.requirement.test.ts",
      "tools/test-value.test.ts",
    ];
    const sources = [
      "services/matching/matcher.ts",
      "services/ingestion/handler.ts",
      "history/first-slice/handler.ts",
      "tools/test-value.ts",
    ];
    expect(findOrphanedTests(tests, sources, [])).toEqual([]);
  });

  it("still reports a qualified test when its source file is gone", () => {
    const tests = ["services/matching/strategy.properties.test.ts"];
    const findings = findOrphanedTests(tests, ["services/matching/matcher.ts"], []);
    expect(findings.map((f) => f.reason)).toEqual(["no source file at services/matching/strategy.ts"]);
  });

  it("does not accept a source file of the same name in another folder", () => {
    const tests = ["services/matching/handler.test.ts"];
    const findings = findOrphanedTests(tests, ["services/ingestion/handler.ts"], []);
    expect(findings.map((f) => f.path)).toEqual(["services/matching/handler.test.ts"]);
  });

  // Listing 7.1 is named for what it guards (the dashboard's route table in
  // routes.ts), so no file name ties it to a source. The sweep raises it once.
  it("reports a test named for a behavior until a person records the decision to keep it", () => {
    const tests = ["services/dashboard/auth/route-guard.test.ts"];
    const sources = ["services/dashboard/routes.ts"];

    expect(findOrphanedTests(tests, sources, []).map((f) => f.path)).toEqual(tests);
    expect(findOrphanedTests(tests, sources, tests)).toEqual([]);
  });

  it("keeps only the files a person named, not their neighbors", () => {
    const tests = ["services/dashboard/auth/route-guard.test.ts", "services/dashboard/old-export.test.ts"];
    const kept = ["services/dashboard/auth/route-guard.test.ts"];
    const findings = findOrphanedTests(tests, ["services/dashboard/routes.ts"], kept);
    expect(findings.map((f) => f.path)).toEqual(["services/dashboard/old-export.test.ts"]);
  });
});
