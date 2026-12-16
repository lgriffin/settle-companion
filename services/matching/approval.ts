// services/matching/approval.ts
// Constraint C-03: no change to a customer's books without a person approving
// it. A MatchResult is only a proposal. This function is the one place where
// an invoice's status changes, and it will not run without a person's name.
import type { Invoice, MatchResult } from "./types";

export class ApprovalRequiredError extends Error {}

// Returns new invoices; the ones passed in are left as they were.
// `people` lists who may approve. An agent's name is never in that list.
export function applyApprovedMatch(
  result: MatchResult,
  invoices: Invoice[],
  approvedBy: string | undefined,
  people: string[],
): Invoice[] {
  if (approvedBy === undefined || !people.includes(approvedBy)) {
    throw new ApprovalRequiredError(`payout ${result.payoutId}: no person has approved this match`);
  }
  const allocated = result.allocations.map((allocation) => allocation.invoiceId);
  return invoices.map((invoice) => {
    if (!allocated.includes(invoice.id)) return { ...invoice };
    // The result's status carries over: "matched", or "needs_review" when
    // part of the payout is still unexplained.
    return { ...invoice, status: result.status };
  });
}
