// tools/requirements/discovery-report.ts
import type { Source } from "./validate-story";

export type Outcome =
  | "open" // not finished yet
  | "discarded" // rejected, parked, or dropped before it was built
  | "reworked" // built, then substantially rewritten or traced to a defect
  | "shipped_unused" // in production; no customer uses it
  | "shipped_used"; // in production and used

export interface StoryRecord {
  id: string;
  source: Source;
  outcome: Outcome;
}

export interface DiscoveryReport {
  closed: number;
  survivalRate: number;
  signalToNoise: number;
}

export function discoveryReport(records: StoryRecord[], source: Source): DiscoveryReport {
  // Open stories have no outcome yet, so they stay out of every rate.
  const closed = records.filter((r) => r.source === source && r.outcome !== "open");
  if (closed.length === 0) return { closed: 0, survivalRate: 0, signalToNoise: 0 };
  const used = closed.filter((r) => r.outcome === "shipped_used").length;
  const unused = closed.filter((r) => r.outcome === "shipped_unused").length;
  return {
    closed: closed.length,
    survivalRate: (used + unused) / closed.length,
    signalToNoise: used / closed.length, // shipping is not enough to count
  };
}
