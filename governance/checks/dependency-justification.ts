// governance/checks/dependency-justification.ts
export interface Justification {
  name: string; // exact package name
  reason: string; // what it is for, and why nothing installed already does it
  approvedBy: string; // a person on the team, by name
}

export interface GateResult {
  passed: boolean;
  unjustified: string[];
}

export function checkNewDependencies(
  before: string[],
  after: string[],
  justifications: Justification[],
  people: string[], // the team; an agent's name is not in this list
): GateResult {
  const added = after.filter((name) => !before.includes(name));
  // An entry counts only with a reason and a named person behind it.
  const complete = justifications.filter(
    (j) => j.reason.trim() !== "" && people.includes(j.approvedBy),
  );
  // Exact match on the name: an entry for "date-utils" must not
  // wave through a different package called "date-utils-extra".
  const unjustified = added.filter((name) => !complete.some((j) => j.name === name));
  return { passed: unjustified.length === 0, unjustified };
}
