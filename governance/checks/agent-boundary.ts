// governance/checks/agent-boundary.ts
export interface AgentPolicy {
  name: string;
  constraintOwner: string;
  mayWrite: string[];
  neverWrite: string[];
  maxFiles: number;
}

// Every pattern in agents.yaml ends in "/**", so a prefix test is enough.
function covers(pattern: string, path: string): boolean {
  return path.startsWith(pattern.replace("**", ""));
}

export function boundaryViolations(policy: AgentPolicy, changedPaths: string[]): string[] {
  const violations: string[] = [];
  for (const path of changedPaths) {
    const excluded = policy.neverWrite.some((pattern) => covers(pattern, path));
    const allowed = policy.mayWrite.some((pattern) => covers(pattern, path));
    // Exclusions are tested first, so widening mayWrite later cannot reopen them.
    if (excluded || !allowed) {
      violations.push(`${path} is outside the boundary of ${policy.name}`);
    }
  }
  if (changedPaths.length > policy.maxFiles) {
    violations.push(`${changedPaths.length} files changed; the limit is ${policy.maxFiles}`);
  }
  // Each message names the person who can change the rule, not a person to blame.
  return violations.map((message) => `${message}. Constraint owner: ${policy.constraintOwner}`);
}
