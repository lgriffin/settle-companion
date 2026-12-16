// governance/checks/dependency-route.ts
export type Route = "auto_merge" | "human_approval" | "issue_only";

export interface DependencyUpdate {
  packageName: string;
  bump: "patch" | "minor" | "major";
  usedIn: "build_and_test" | "runtime";
}

export interface DependencyPolicy {
  exclusionZones: string[]; // package names no agent may update
  exceptionSignedBy: string; // "james"
  exceptionReviewBy: string; // an ISO date: "2026-06-18"
}

export function routeUpdate(update: DependencyUpdate, policy: DependencyPolicy, today: string): Route {
  // Exclusion zones are tested first: no phase and no exception reaches them.
  if (policy.exclusionZones.includes(update.packageName)) {
    return "issue_only";
  }
  const coveredByException = update.usedIn === "build_and_test" && update.bump === "patch";
  // ISO dates compare correctly as plain strings.
  const exceptionStillValid = today <= policy.exceptionReviewBy;
  if (coveredByException && exceptionStillValid) {
    return "auto_merge";
  }
  // The default is a person. An exception nobody renews ends here by itself.
  return "human_approval";
}
