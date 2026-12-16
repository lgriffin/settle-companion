// tools/metrics/survival.ts
export interface ChangeRecord {
  openedBy: "agent" | "human";
  state: "open" | "closed" | "merged"; // closed: shut without merging
  mergedAt?: Date;
  inProductionAt?: Date; // missing when the canary rolled it back
  reworkedAt?: Date; // reverted or substantially rewritten
}

const WINDOW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
function daysBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / DAY_MS;
}

export function survived(change: ChangeRecord): boolean {
  if (!change.mergedAt || !change.inProductionAt) return false;
  if (!change.reworkedAt) return true;
  return daysBetween(change.mergedAt, change.reworkedAt) > WINDOW_DAYS;
}

// A change merged last week has survived nothing yet. Leave it out.
function canBeJudged(change: ChangeRecord, asOf: Date): boolean {
  if (change.state === "closed") return true;
  if (!change.mergedAt) return false;
  return daysBetween(change.mergedAt, asOf) >= WINDOW_DAYS;
}

export function survivalRate(changes: ChangeRecord[], asOf: Date): number {
  const judged = changes.filter(
    (change) => change.openedBy === "agent" && canBeJudged(change, asOf),
  );
  if (judged.length === 0) return 0;
  return judged.filter(survived).length / judged.length;
}
