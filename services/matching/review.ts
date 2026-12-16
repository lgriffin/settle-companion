// services/matching/review.ts
// The caller of matchPayout. Chapter 6: "If a payout that would be called
// matched has allocations that do not sum to its amount, throw
// UnbalancedError. The caller marks the payout needs_review." This is that
// caller (REQ-MAT-007).
import type { Invoice, MatchResult, Payout } from "./types";
import { CurrencyMismatchError, UnbalancedError } from "./errors";
import { matchPayout } from "./matcher";

export interface ReviewedMatch {
  result: MatchResult;
  note: string; // why a person is being asked to look, or "balanced"
}

export function matchForReview(payout: Payout, invoices: Invoice[]): ReviewedMatch {
  try {
    const result = matchPayout(payout, invoices);
    if (result.status === "matched") return { result, note: "balanced" };
    return { result, note: `${result.unmatched.length} transaction(s) could not be matched` };
  } catch (error) {
    if (error instanceof UnbalancedError || error instanceof CurrencyMismatchError) {
      // The engine refused. Nothing is allocated and every line is shown.
      const result: MatchResult = {
        payoutId: payout.id,
        allocations: [],
        unmatched: [...payout.transactions],
        status: "needs_review",
      };
      return { result, note: error.message };
    }
    throw error; // anything else is a defect, not a payout to review
  }
}
