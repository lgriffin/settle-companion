// services/matching/matcher.survivors.test.ts
// Tests written after a mutation run (`npm run mutation`), for the surviving
// mutants that mattered: places where the code could be broken and no test
// would say so (Chapter 8, Section 8.4). Each expected value is worked out by
// hand from the requirement it cites.
import { describe, expect, it } from "vitest";
import { CurrencyMismatchError } from "./errors";
import { matchPayout } from "./matcher";
import { amount, charge, openInvoice, refund } from "./testing/builders";
import type { Payout, Transaction } from "./types";

describe("matchPayout, cases a mutation run showed were untested", () => {
  it("refuses a line whose fee alone is in another currency (REQ-MAT-006)", () => {
    const line: Transaction = { id: "txn-1", kind: "charge", gross: amount(10000, "USD"), fee: amount(290, "EUR") };
    const payout: Payout = { id: "PO-5001", amount: amount(9710), transactions: [line] };

    expect(() => matchPayout(payout, [])).toThrow(CurrencyMismatchError);
  });

  it("refuses a line whose gross alone is in another currency (REQ-MAT-006)", () => {
    const line: Transaction = { id: "txn-1", kind: "charge", gross: amount(10000, "EUR"), fee: amount(290, "USD") };
    const payout: Payout = { id: "PO-5002", amount: amount(9710), transactions: [line] };

    expect(() => matchPayout(payout, [])).toThrow(CurrencyMismatchError);
  });

  it("allocates a sale with no fee in full, right up to the invoice total (REQ-MAT-002)", () => {
    const payout: Payout = {
      id: "PO-5003",
      amount: amount(10000),
      transactions: [charge("txn-1", 10000, 0, "INV-1")],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000)]);

    expect(result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(10000) }]);
    expect(result.status).toBe("matched");
  });

  it("still matches the other invoices when one invoice is overpaid (REQ-MAT-002, REQ-MAT-008)", () => {
    // INV-1: 100.00 paid in full, fee 2.90. INV-2 is for 50.00 but the charge is 60.00, fee 1.74.
    // Payout: 97.10 + 58.26 = 155.36.
    const tooMuch = charge("txn-2", 6000, 174, "INV-2");
    const payout: Payout = {
      id: "PO-5004",
      amount: amount(15536),
      transactions: [charge("txn-1", 10000, 290, "INV-1"), tooMuch],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000), openInvoice("INV-2", 5000)]);

    // Only INV-1's fee is split, and it has only one invoice to go to.
    expect(result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(9710) }]);
    expect(result.unmatched).toEqual([tooMuch]);
    expect(result.status).toBe("needs_review");
  });

  it("shows a sale and its full refund when together they leave the invoice nothing (REQ-MAT-008)", () => {
    // INV-2: a sale of 50.00 (fee 1.45) refunded in full, with the fee returned.
    // The two lines cancel, so the payout is INV-1's 97.10 alone.
    const sale = charge("txn-2", 5000, 145, "INV-2");
    const itsRefund = refund("txn-3", 5000, 145, "INV-2");
    const payout: Payout = {
      id: "PO-5005",
      amount: amount(9710),
      transactions: [charge("txn-1", 10000, 290, "INV-1"), sale, itsRefund],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000), openInvoice("INV-2", 5000)]);

    expect(result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(9710) }]);
    expect(result.unmatched).toEqual([sale, itsRefund]);
    expect(result.status).toBe("needs_review");
  });

  it("allocates nothing when the fee split would leave an invoice below zero (REQ-MAT-008, REQ-MAT-001)", () => {
    // INV-A is for 1,000.00 and receives a part payment of 1.00 with no fee.
    // INV-B is for 10.00, paid in full, with a fee of 5.00.
    // Split in proportion to the invoice totals, INV-A would carry 4.96 of the
    // fee against 1.00 received: less than nothing. The engine does not guess.
    const partPayment = charge("txn-1", 100, 0, "INV-A");
    const highFee = charge("txn-2", 1000, 500, "INV-B");
    // Payout: 1.00 + (10.00 - 5.00) = 6.00.
    const payout: Payout = { id: "PO-5006", amount: amount(600), transactions: [partPayment, highFee] };

    const result = matchPayout(payout, [openInvoice("INV-A", 100000), openInvoice("INV-B", 1000)]);

    expect(result).toEqual({
      payoutId: "PO-5006",
      allocations: [],
      unmatched: [partPayment, highFee],
      status: "needs_review",
    });
  });

  it("allocates nothing when the fee split would put an invoice above its total (REQ-MAT-002, REQ-MAT-008)", () => {
    // INV-A: 100.00 paid in full, no fee. INV-B: 50.00 paid in full, no fee,
    // then a refund of 10.00 on which the provider returns a fee of 2.00.
    // The fee on the matched lines is therefore -2.00, and INV-A's share of it
    // would lift INV-A above the 100.00 it is for.
    const lines = [
      charge("txn-1", 10000, 0, "INV-A"),
      charge("txn-2", 5000, 0, "INV-B"),
      refund("txn-3", 1000, 200, "INV-B"),
    ];
    // Payout: 100.00 + 50.00 - (10.00 - 2.00) = 142.00.
    const payout: Payout = { id: "PO-5007", amount: amount(14200), transactions: lines };

    const result = matchPayout(payout, [openInvoice("INV-A", 10000), openInvoice("INV-B", 5000)]);

    expect(result.allocations).toEqual([]);
    expect(result.unmatched).toEqual(lines);
    expect(result.status).toBe("needs_review");
  });

  it("breaks a tie between equal invoices the same way whatever the order of the payout's lines (REQ-MAT-003)", () => {
    // As in matcher.test.ts: two invoices of 50.00, fees of 1.01 in all, and
    // the spare cent of the fee goes to the lowest invoice id, INV-A
    // (constraint C-08).
    const payout: Payout = {
      id: "PO-5008",
      amount: amount(9899),
      transactions: [charge("txn-1", 5000, 51, "INV-B"), charge("txn-2", 5000, 50, "INV-A")],
    };

    const result = matchPayout(payout, [openInvoice("INV-B", 5000), openInvoice("INV-A", 5000)]);

    expect(result.allocations).toEqual([
      { invoiceId: "INV-A", amount: amount(4949) },
      { invoiceId: "INV-B", amount: amount(4950) },
    ]);
  });
});
