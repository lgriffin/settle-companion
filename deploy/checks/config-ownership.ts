// deploy/checks/config-ownership.ts
export interface ConfigEntry {
  key: string;
  owner?: string;
  rationale?: string;
  setBy: "human" | "agent";
  reviewBy?: string;        // ISO date, for example "2026-11-20"
}

const PEOPLE = ["elena", "james", "sarah", "marcus", "priya"];
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function ownershipProblems(entries: ConfigEntry[], today: Date): string[] {
  const problems: string[] = [];
  for (const entry of entries) {
    // An owner is a person. An agent or a team name cannot answer a question.
    if (!entry.owner || !PEOPLE.includes(entry.owner)) {
      problems.push(`${entry.key}: no named owner`);
    }
    if (!entry.rationale) {
      problems.push(`${entry.key}: no rationale`);
    }
    if (!entry.reviewBy) {
      problems.push(`${entry.key}: no review date`);
      continue;
    }
    // Agent-set values rest on observed conditions, so they expire sooner.
    let limitDays = 90;
    if (entry.setBy === "agent") limitDays = 30;
    const daysLeft = (Date.parse(entry.reviewBy) - today.getTime()) / MS_PER_DAY;
    if (daysLeft < 0) problems.push(`${entry.key}: review overdue`);
    if (daysLeft > limitDays) problems.push(`${entry.key}: review date too far out`);
  }
  return problems;
}
