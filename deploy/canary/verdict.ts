// deploy/canary/verdict.ts
export interface Sample {
  payouts: number;          // payouts handled in the window, real and replayed
  errorRate: number;        // failed requests divided by all requests
  p99LatencyMs: number;     // 99 of every 100 requests were faster than this
  memoryMb: number;
  dbCallsPerPayout: number;
}

export type Verdict = "promote" | "hold" | "rollback";

// Proposed by Priya, approved by James. Changing a number here is a release
// decision, so this file sits under deploy/, where no agent may write.
const MIN_PAYOUTS = 300;          // 3 divided by MAX_ERROR_RATE; see the text
const MAX_ERROR_RATE = 0.01;      // 1.0%
const MAX_LATENCY_RATIO = 1.25;   // canary p99 may be 25% slower, no more
const MAX_MEMORY_RATIO = 1.2;
const MAX_DB_CALL_RATIO = 1.1;

export function canaryVerdict(canary: Sample, stable: Sample): Verdict {
  // Too little traffic proves nothing. A quiet window is not a healthy one.
  if (canary.payouts < MIN_PAYOUTS) return "hold";

  if (canary.errorRate > MAX_ERROR_RATE) return "rollback";
  if (canary.p99LatencyMs > stable.p99LatencyMs * MAX_LATENCY_RATIO) return "rollback";
  if (canary.memoryMb > stable.memoryMb * MAX_MEMORY_RATIO) return "rollback";
  if (canary.dbCallsPerPayout > stable.dbCallsPerPayout * MAX_DB_CALL_RATIO) return "rollback";

  return "promote";
}
