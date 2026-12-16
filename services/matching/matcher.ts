// services/matching/matcher.ts
import { Payout, Invoice, MatchResult } from "./types";
import { UnbalancedError, CurrencyMismatchError } from "./errors";
import { allocate } from "./allocate";

export function matchPayout(payout: Payout, invoices: Invoice[]): MatchResult {
  const result = allocate(payout, invoices); // mostly agent-written
  assertBalanced(payout, result);
  return result;
}

// Properties a reviewer can defend without tracing the allocation itself.
function assertBalanced(payout: Payout, result: MatchResult): void {
  let totalMinor = 0;
  for (const allocation of result.allocations) {
    if (allocation.amount.currency !== payout.amount.currency) {
      throw new CurrencyMismatchError("allocation in a different currency");
    }
    if (allocation.amount.amountMinor < 0) {
      throw new UnbalancedError("negative allocation");
    }
    totalMinor += allocation.amount.amountMinor;
  }
  // REQ-MAT-007: a payout may be called matched only if every cent is accounted for.
  if (result.status === "matched" && totalMinor !== payout.amount.amountMinor) {
    throw new UnbalancedError("allocations do not sum to the payout");
  }
}
