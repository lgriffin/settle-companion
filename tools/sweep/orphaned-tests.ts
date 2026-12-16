// tools/sweep/orphaned-tests.ts
export interface SweepFinding {
  kind: "orphaned_test" | "unreachable_export" | "unused_dependency" | "unread_config";
  path: string;
  reason: string;
  // Filled in by a person at triage. The sweep never sets it.
  decision?: "remove" | "keep" | "investigate";
}

// A test file is orphaned when the source file it was written for is gone.
// "matcher.test.ts" and "matcher.properties.test.ts" are both written for "matcher.ts".
export function findOrphanedTests(
  testFiles: string[],
  sourceFiles: string[],
  kept: string[], // test files a person has already decided to keep
): SweepFinding[] {
  const findings: SweepFinding[] = [];
  for (const testFile of testFiles) {
    const folder = testFile.slice(0, testFile.lastIndexOf("/") + 1);
    const name = testFile.slice(folder.length).split(".")[0];
    const expectedSource = folder + name + ".ts";
    if (kept.includes(testFile) || sourceFiles.includes(expectedSource)) {
      continue;
    }
    findings.push({
      kind: "orphaned_test",
      path: testFile,
      reason: "no source file at " + expectedSource,
    });
  }
  return findings;
}
