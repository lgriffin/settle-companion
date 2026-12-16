// tools/requirements/trace.ts
// The traceability check, run by `npm run trace` and as the last step of
// `npm run verify`.
//
// It reads every requirement id from requirements/*.md, every id cited in a
// unit test in the trusted suite, and every id tagged on a scenario under
// features/. It fails if a requirement has no unit test and no scenario, if a
// test or scenario cites an id that does not exist, or if a requirement is
// missing a field or does not have the shape of its EARS pattern.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReport, countScenarioTags, countUnitTestRefs, parseRequirements } from "./trace-core";
import type { Requirement } from "./trace-core";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

// Folders the trusted suite does not run, so their tests do not count.
// This file's own tests are skipped too: they cite made-up ids on purpose.
const SKIP = ["node_modules", "history", ".stryker-tmp", "reports", ".git"];
const OWN_TEST = join("tools", "requirements", "trace-core.test.ts");

// Every file under `dir` whose name ends with `suffix`.
function filesEndingWith(dir: string, suffix: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...filesEndingWith(path, suffix));
    } else if (entry.name.endsWith(suffix)) {
      found.push(path);
    }
  }
  return found.sort();
}

function addInto(total: Map<string, number>, part: Map<string, number>): void {
  for (const [id, count] of part) total.set(id, (total.get(id) ?? 0) + count);
}

const requirements: Requirement[] = [];
for (const path of filesEndingWith(join(ROOT, "requirements"), ".md")) {
  requirements.push(...parseRequirements(readFileSync(path, "utf8"), relative(ROOT, path)));
}

const unitTestRefs = new Map<string, number>();
for (const path of filesEndingWith(ROOT, ".test.ts")) {
  if (relative(ROOT, path) === OWN_TEST) continue;
  if (path.endsWith(".quarantine.test.ts")) continue;
  addInto(unitTestRefs, countUnitTestRefs(readFileSync(path, "utf8")));
}

const scenarioTags = new Map<string, number>();
for (const path of filesEndingWith(join(ROOT, "features"), ".feature")) {
  addInto(scenarioTags, countScenarioTags(readFileSync(path, "utf8")));
}

const report = buildReport(requirements, unitTestRefs, scenarioTags);

console.log("Requirement   EARS pattern        Unit test refs   Scenarios");
console.log("-----------   -----------------   --------------   ---------");
for (const row of report.rows) {
  console.log(
    `${row.id.padEnd(13)} ${row.pattern.padEnd(19)} ${String(row.unitTestRefs).padStart(14)}   ${String(row.scenarios).padStart(9)}`,
  );
}
console.log("");

if (report.problems.length > 0) {
  console.log(`Traceability check FAILED: ${report.problems.length} problem(s)`);
  for (const problem of report.problems) console.log(`  - ${problem}`);
  process.exit(1);
}
console.log(`Traceability check passed: ${report.rows.length} requirements, each verified by at least one unit test or scenario.`);
