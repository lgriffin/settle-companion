// tools/provenance/check.ts
export interface Provenance {
  files: string[];
  promptFile: string;
  decision: "human-review" | "written-rule";
  decisionOwner: string;
  reviewers: string[];
  ruleRef?: string; // present only when a written rule let the change pass
}

// people: the team's humans. An agent's name is never in this list.
export function provenanceProblems(
  changedFiles: string[],
  manifests: Provenance[],
  people: string[],
): string[] {
  const problems: string[] = [];
  for (const file of changedFiles) {
    const covered = manifests.some((m) => m.files.includes(file));
    if (!covered) problems.push(`${file}: no manifest names this file`);
  }
  for (const m of manifests) {
    if (m.promptFile === "") problems.push("intent missing: no prompt file");
    if (!people.includes(m.decisionOwner)) {
      problems.push(`decision owner "${m.decisionOwner}" is not a person`);
    }
    if (m.decision === "human-review" && m.reviewers.length === 0) {
      problems.push("human review claimed, but no reviewer recorded");
    }
    if (m.decision === "written-rule" && m.ruleRef === undefined) {
      problems.push("passed under a rule, but the rule is not cited");
    }
  }
  return problems; // an empty list lets the merge proceed
}
