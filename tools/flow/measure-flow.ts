// tools/flow/measure-flow.ts
export interface Interval {
  what: string; // "waiting for a runner", "pipeline run", "review"
  kind: "active" | "waiting";
  start: Date;
  end: Date;
}

export interface FlowMeasures {
  leadTimeMinutes: number;
  cycleTimeMinutes: number;
  activityRatio: number;
}

function minutes(interval: Interval): number {
  return (interval.end.getTime() - interval.start.getTime()) / 60000;
}

// Intervals cover one pull request from opened to merged, with no gaps.
export function measureFlow(intervals: Interval[]): FlowMeasures {
  let leadTimeMinutes = 0;
  let cycleTimeMinutes = 0;
  for (const interval of intervals) {
    leadTimeMinutes += minutes(interval); // every minute counts as elapsed
    if (interval.kind === "active") {
      cycleTimeMinutes += minutes(interval); // only worked minutes count here
    }
  }
  if (leadTimeMinutes === 0) {
    return { leadTimeMinutes: 0, cycleTimeMinutes: 0, activityRatio: 0 };
  }
  const activityRatio = cycleTimeMinutes / leadTimeMinutes;
  return { leadTimeMinutes, cycleTimeMinutes, activityRatio };
}
