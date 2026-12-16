// tools/history/show.ts
// Runs one exhibit under history/ and explains the result.
//
//   npm run first-slice    (history/first-slice: Listing 1.1 and its tests)
//   npm run mirror-test    (history/mirror-test: Listing 8.1 and its test)
//
// Each exhibit holds defective code from the story, the tests that were
// generated from that code (*.test.ts), and tests derived from the requirement
// (*.requirement.test.ts). The point is to see the first kind pass while the
// second kind fails. This script exits 0 when that is what happened, so the
// expected failure does not break anything, and exits 1 if the exhibit no
// longer shows what it is meant to show.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

const EXHIBITS: Record<string, { title: string; lesson: string[] }> = {
  "first-slice": {
    title: "The first slice (Chapter 1, Listing 1.1; examined in Chapter 8)",
    lesson: [
      "The code-derived tests pass because they ask the handler to do what the",
      "handler does: store one tidy, complete page. They describe the code.",
      "The requirement-derived tests fail because they describe the provider:",
      "a report comes in pages, and a short page can say that more is coming",
      "(REQ-ING-001, REQ-ING-003). The first slice never reads hasMore.",
      "Compare history/stop-sketch/handler.ts (Listing 2.1) and the rebuilt services/ingestion/handler.ts, which passes the",
      "same requirements in `npm test`.",
    ],
  },
  "mirror-test": {
    title: "The mirror test (Chapter 8, Listing 8.1)",
    lesson: [
      "The generated test asserts 57 because 57 is what the function returned",
      "when the test was written. The requirement says the provider rounds each",
      "fee to the nearest cent: 57.71 cents is 58 (REQ-MAT-010).",
      "Compare services/matching/fees.ts, the corrected function, and its test.",
    ],
  },
};

interface TestOutcome {
  title: string;
  passed: boolean;
}

const name = process.argv[2] ?? "";
const exhibit = EXHIBITS[name];
if (exhibit === undefined) {
  console.error(`usage: tsx tools/history/show.ts <${Object.keys(EXHIBITS).join(" | ")}>`);
  process.exit(2);
}

// Run the exhibit's tests with the JSON reporter and read the results back.
const outDir = mkdtempSync(join(tmpdir(), "settle-history-"));
const outFile = join(outDir, "results.json");
const run = spawnSync(
  process.execPath,
  [
    join(ROOT, "node_modules", "vitest", "vitest.mjs"),
    "run",
    `history/${name}/`,
    "--config",
    join(ROOT, "history", "vitest.config.ts"),
    "--reporter=json",
    `--outputFile=${outFile}`,
  ],
  { cwd: ROOT, encoding: "utf8" },
);

let results: any;
try {
  results = JSON.parse(readFileSync(outFile, "utf8"));
} catch {
  console.error("The test runner produced no results. Its output was:");
  console.error(run.stdout);
  console.error(run.stderr);
  process.exit(1);
} finally {
  rmSync(outDir, { recursive: true, force: true });
}

const fromCode: TestOutcome[] = [];
const fromRequirement: TestOutcome[] = [];
for (const file of results.testResults) {
  const list = String(file.name).endsWith(".requirement.test.ts") ? fromRequirement : fromCode;
  for (const assertion of file.assertionResults) {
    list.push({ title: assertion.title, passed: assertion.status === "passed" });
  }
}

function print(heading: string, outcomes: TestOutcome[]): void {
  const passed = outcomes.filter((outcome) => outcome.passed).length;
  console.log(`${heading}: ${passed} passed, ${outcomes.length - passed} failed`);
  for (const outcome of outcomes) {
    console.log(`  ${outcome.passed ? "PASS" : "FAIL"}  ${outcome.title}`);
  }
  console.log("");
}

console.log(exhibit.title);
console.log("");
print("Tests generated from the code", fromCode);
print("Tests derived from the requirement", fromRequirement);

const codeTestsAllPass = fromCode.length > 0 && fromCode.every((outcome) => outcome.passed);
const requirementTestsAllFail = fromRequirement.length > 0 && fromRequirement.every((outcome) => !outcome.passed);

if (codeTestsAllPass && requirementTestsAllFail) {
  console.log("This is the expected result, and it is the point of the exhibit.");
  for (const line of exhibit.lesson) console.log(line);
  console.log("");
  console.log("Exit code 0: the failures above are the demonstration, not a broken build.");
  process.exit(0);
}

console.log("The exhibit no longer shows what it is meant to show.");
console.log("Expected every code-derived test to pass and every requirement-derived test to fail.");
process.exit(1);
