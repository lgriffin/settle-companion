// governance/checks/review-trigger.ts
export interface DayOfTraffic {
  date: string; // for example "2026-07-06"
  peakPayoutsPerMinute: number;
  slowestSecondsToDashboard: number;
}

export interface ReviewTrigger {
  adr: string; // "ADR-0001"
  maxPeakPerMinute: number; // 500
  maxSecondsToDashboard: number; // 30
  badDaysToFire: number; // 5
  windowDays: number; // 30
}

export function triggerFired(trigger: ReviewTrigger, history: DayOfTraffic[]): boolean {
  // Only the latest window counts: an old spike should not reopen a decision.
  const recent = history.slice(-trigger.windowDays);
  const badDays = recent.filter(
    (day) =>
      day.peakPayoutsPerMinute > trigger.maxPeakPerMinute ||
      day.slowestSecondsToDashboard > trigger.maxSecondsToDashboard,
  );
  return badDays.length >= trigger.badDaysToFire;
}
