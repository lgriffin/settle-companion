// governance/checks/classify.ts
export type Tier = "tier_1" | "tier_2" | "tier_3";

export interface Change {
  files: string[]; // every path the pull request touches
  linesChanged: number;
  author: "human" | "settle-coding-agent" | "dependency-update-agent";
  devToolingPatch: boolean; // set by the pipeline from the lockfile diff
}

const TIER_3_PATHS = [
  "services/matching/", "services/ingestion/provider/", "packages/money/",
  "migrations/", "services/dashboard/auth/",
];

function isDocs(file: string): boolean {
  return file.startsWith("docs/") && !file.startsWith("docs/adr/");
}

function isPackageFile(file: string): boolean {
  return file.endsWith("package.json") || file === "package-lock.json";
}

export function classify(change: Change): Tier {
  // The riskiest rule runs first, so one critical file outweighs fifty safe ones.
  const touchesCritical = change.files.some((file) =>
    TIER_3_PATHS.some((prefix) => file.startsWith(prefix)));
  if (touchesCritical || change.linesChanged >= 500) return "tier_3";
  if (change.files.length === 0) return "tier_2"; // every() is true of an empty list
  if (change.files.every(isDocs)) return "tier_1";
  if (change.files.every((file) => file.includes("/generated/"))) return "tier_1";
  const depPatch = change.author === "dependency-update-agent" && change.devToolingPatch;
  if (depPatch && change.files.every(isPackageFile)) return "tier_1";
  return "tier_2"; // anything no rule names gets a human
}
