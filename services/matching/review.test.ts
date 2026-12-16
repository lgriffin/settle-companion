// Unit tests for matchForReview, the caller that turns the engine's refusals
// into a payout a person looks at. Expected values are stated from the
// requirements, not read from the code.
import { describe, expect, it } from "vitest";
import { matchForReview } from "./review";
import { amount, charge, openInvoice } from "./testing/builders";
import type { Invoice, Payout } from "./types";

describe("matchForReview", () => {
  it("passes a balanced match through untouched (REQ-MAT-001)", () => {
    // 100.00 less a fee of 2.90 is 97.10.
    const payout: Payout = {
      id: "PO-3001",
      amount: amount(9710),
      transactions: [charge("txn-1", 10000, 290, "INV-1")],
    };

    const reviewed = matchForReview(payout, [openInvoice("INV-1", 10000)]);

    expect(reviewed.result.status).toBe("matched");
    expect(reviewed.result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(9710) }]);
    expect(reviewed.note).toBe("balanced");
  });

  it("marks a payout needs_review when its cents do not add up (REQ-MAT-007)", () => {
    // Source: Chapter 6, Section 6.4: "The caller marks the payout needs_review."
    // The line nets to 97.10; the provider paid 97.11.
    const line = charge("txn-1", 10000, 290, "INV-1");
    const payout: Payout = { id: "PO-3002", amount: amount(9711), transactions: [line] };

    const reviewed = matchForReview(payout, [openInvoice("INV-1", 10000)]);

    expect(reviewed.result).toEqual({
      payoutId: "PO-3002",
      allocations: [],
      unmatched: [line],
      status: "needs_review",
    });
    expect(reviewed.note).toBe("allocations do not sum to the payout");
  });

  it("marks a payout needs_review when a currency does not match, without converting (REQ-MAT-006)", () => {
    const line = charge("txn-1", 10000, 290, "INV-1", "EUR");
    const payout: Payout = { id: "PO-3003", amount: amount(9710), transactions: [line] };

    const reviewed = matchForReview(payout, [openInvoice("INV-1", 10000)]);

    expect(reviewed.result.status).toBe("needs_review");
    expect(reviewed.result.allocations).toEqual([]);
    expect(reviewed.result.unmatched).toEqual([line]);
  });

  it("says how many transactions a person needs to look at (REQ-MAT-008)", () => {
    const payout: Payout = {
      id: "PO-3004",
      amount: amount(3884),
      transactions: [charge("txn-1", 4000, 116)],
    };

    const reviewed = matchForReview(payout, []);

    expect(reviewed.note).toBe("1 transaction(s) could not be matched");
  });

  it("does not disguise a defect as a payout to review (REQ-MAT-007)", () => {
    // Only the engine's two refusals become needs_review. Anything else, such
    // as being handed no invoice list at all, is a bug and must surface as one.
    const payout: Payout = { id: "PO-3005", amount: amount(0), transactions: [] };
    const noList = undefined as unknown as Invoice[];

    expect(() => matchForReview(payout, noList)).toThrow(TypeError);
  });
});
