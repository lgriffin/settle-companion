// Example-based tests for matchPayout (Listings 6.3 and 6.4, wired together).
//
// The rule from Chapter 8, Section 8.2 applies here: every expected value
// names where it came from (a requirement, a constraint, or a worked example
// in the book) and is written out by hand. "Observed output" is not a source.
import { describe, expect, it } from "vitest";
import { CurrencyMismatchError, UnbalancedError } from "./errors";
import { matchPayout } from "./matcher";
import { amount, charge, chargeback, openInvoice, refund } from "./testing/builders";
import type { Invoice, Payout } from "./types";

describe("matchPayout", () => {
  it("matches the worked example of Chapter 4: sales, fees and one refund (REQ-MAT-001, REQ-MAT-009)", () => {
    // Source: Chapter 4, Section 4.4. Gross sales of 4,120.00, fees of 119.48
    // and one refund of 85.00 give a payout of 3,915.52.
    // Two invoices make up the sales: 2,500.00 and 1,620.00. The fee is 2.9
    // percent: 72.50 on the first and 46.98 on the second (119.48 in all).
    const invoices = [openInvoice("INV-1001", 250000), openInvoice("INV-1002", 162000)];
    const payout: Payout = {
      id: "PO-2001",
      amount: amount(391552),
      transactions: [
        charge("txn-1", 250000, 7250, "INV-1001"),
        charge("txn-2", 162000, 4698, "INV-1002"),
        refund("txn-3", 8500, 0, "INV-1002"),
      ],
    };

    const result = matchPayout(payout, invoices);

    // INV-1001: 2,500.00 less its fee share of 72.50 = 2,427.50.
    // INV-1002: 1,620.00 less the refund of 85.00 less its fee share of 46.98 = 1,488.02.
    // 2,427.50 + 1,488.02 = 3,915.52, the payout.
    expect(result).toEqual({
      payoutId: "PO-2001",
      allocations: [
        { invoiceId: "INV-1001", amount: amount(242750) },
        { invoiceId: "INV-1002", amount: amount(148802) },
      ],
      unmatched: [],
      status: "matched",
    });
  });

  it("puts the fee's rounding remainder on the largest invoice (REQ-MAT-005)", () => {
    // Three invoices of 50.00, 30.00 and 20.00, paid in full. The provider's
    // fees on the three charges come to 1.01, so the payout is 98.99.
    // Shares of the fee, rounded down: 50, 30, 20. The spare cent goes to the
    // largest invoice (Elena, 2026-04-30): 51, 30, 20.
    const invoices = [openInvoice("INV-A", 5000), openInvoice("INV-B", 3000), openInvoice("INV-C", 2000)];
    const payout: Payout = {
      id: "PO-2002",
      amount: amount(9899),
      transactions: [
        charge("txn-1", 5000, 50, "INV-A"),
        charge("txn-2", 3000, 30, "INV-B"),
        charge("txn-3", 2000, 21, "INV-C"),
      ],
    };

    const result = matchPayout(payout, invoices);

    // 50.00 - 0.51 = 49.49; 30.00 - 0.30 = 29.70; 20.00 - 0.20 = 19.80.
    expect(result.allocations).toEqual([
      { invoiceId: "INV-A", amount: amount(4949) },
      { invoiceId: "INV-B", amount: amount(2970) },
      { invoiceId: "INV-C", amount: amount(1980) },
    ]);
    expect(result.status).toBe("matched");
  });

  it("takes a chargeback off the invoice it names (REQ-MAT-009)", () => {
    // A sale of 100.00 with a fee of 2.90, and a chargeback of 30.00 on the
    // same invoice. The payout is 100.00 - 2.90 - 30.00 = 67.10 (C-05).
    const payout: Payout = {
      id: "PO-2003",
      amount: amount(6710),
      transactions: [charge("txn-1", 10000, 290, "INV-1"), chargeback("txn-2", 3000, 0, "INV-1")],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000)]);

    expect(result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(6710) }]);
    expect(result.status).toBe("matched");
  });

  it("shows a transaction that names no invoice instead of forcing it onto one (REQ-MAT-008, REQ-MAT-001)", () => {
    // Source: Elena, Chapter 8, Section 8.4: money no invoice explains is shown.
    // Sale 1: 100.00, fee 2.90, names INV-1. Sale 2: 40.00, fee 1.16, names nothing.
    // Payout: 97.10 + 38.84 = 135.94.
    const stray = charge("txn-2", 4000, 116);
    const payout: Payout = {
      id: "PO-2004",
      amount: amount(13594),
      transactions: [charge("txn-1", 10000, 290, "INV-1"), stray],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000)]);

    // 97.10 is allocated and 38.84 is shown: 135.94, every cent of the payout.
    expect(result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(9710) }]);
    expect(result.unmatched).toEqual([stray]);
    expect(result.status).toBe("needs_review");
  });

  it("shows a transaction whose invoice reference is unknown (REQ-MAT-008)", () => {
    const stray = charge("txn-1", 4000, 116, "INV-404");
    const payout: Payout = { id: "PO-2005", amount: amount(3884), transactions: [stray] };

    const result = matchPayout(payout, [openInvoice("INV-1", 4000)]);

    expect(result.allocations).toEqual([]);
    expect(result.unmatched).toEqual([stray]);
    expect(result.status).toBe("needs_review");
  });

  it("does not match against an invoice that is no longer open (REQ-MAT-008)", () => {
    const line = charge("txn-1", 4000, 116, "INV-1");
    const payout: Payout = { id: "PO-2006", amount: amount(3884), transactions: [line] };
    const alreadyMatched: Invoice = { id: "INV-1", total: amount(4000), status: "matched" };

    const result = matchPayout(payout, [alreadyMatched]);

    expect(result.allocations).toEqual([]);
    expect(result.unmatched).toEqual([line]);
  });

  it("shows a transaction whose reference fits two open invoices (REQ-MAT-008)", () => {
    const line = charge("txn-1", 4000, 116, "INV-1");
    const payout: Payout = { id: "PO-2007", amount: amount(3884), transactions: [line] };

    const result = matchPayout(payout, [openInvoice("INV-1", 4000), openInvoice("INV-1", 9000)]);

    expect(result.allocations).toEqual([]);
    expect(result.unmatched).toEqual([line]);
    expect(result.status).toBe("needs_review");
  });

  it("shows a refund whose original sale is not in this payout (REQ-MAT-008)", () => {
    // The provider's guide says a refund can arrive before the charge it
    // refers to (Chapter 6, Section 6.5). Alone it would make a negative
    // allocation, so a person looks at it.
    // Sale: 100.00, fee 2.90, names INV-1. Refund: 20.00, names INV-2.
    // Payout: 97.10 - 20.00 = 77.10.
    const lonely = refund("txn-2", 2000, 0, "INV-2");
    const payout: Payout = {
      id: "PO-2008",
      amount: amount(7710),
      transactions: [charge("txn-1", 10000, 290, "INV-1"), lonely],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000), openInvoice("INV-2", 5000)]);

    expect(result.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(9710) }]);
    expect(result.unmatched).toEqual([lonely]);
    expect(result.status).toBe("needs_review");
  });

  it("never allocates more to an invoice than its total (REQ-MAT-002)", () => {
    // A charge of 120.00 names an invoice of 100.00. The engine does not put
    // 116.52 on a 100.00 invoice; it shows the charge to a person.
    const tooMuch = charge("txn-1", 12000, 348, "INV-1");
    const payout: Payout = { id: "PO-2009", amount: amount(11652), transactions: [tooMuch] };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000)]);

    expect(result.allocations).toEqual([]);
    expect(result.unmatched).toEqual([tooMuch]);
    expect(result.status).toBe("needs_review");
  });

  it("gives the same answer whichever way round two equal invoices are listed (REQ-MAT-003)", () => {
    // Two invoices of 50.00, both paid in full; fees of 0.50 and 0.51 (1.01).
    // Each share of the fee rounds down to 50, leaving one cent. Both invoices
    // are "the largest". Elena's tie-break (constraint C-08, Chapter 8) gives
    // the cent to the lowest invoice id, so INV-A carries 51 of the fee and
    // INV-B 50, in either order of the list: 50.00 - 0.51 and 50.00 - 0.50.
    const payout: Payout = {
      id: "PO-2010",
      amount: amount(9899),
      transactions: [charge("txn-1", 5000, 50, "INV-A"), charge("txn-2", 5000, 51, "INV-B")],
    };
    const a = openInvoice("INV-A", 5000);
    const b = openInvoice("INV-B", 5000);
    const expected = [
      { invoiceId: "INV-A", amount: amount(4949) },
      { invoiceId: "INV-B", amount: amount(4950) },
    ];

    expect(matchPayout(payout, [a, b]).allocations).toEqual(expected);
    expect(matchPayout(payout, [b, a]).allocations).toEqual(expected);
  });

  it("changes nothing when the same payout is matched a second time (REQ-MAT-004)", () => {
    const invoices = [openInvoice("INV-1", 10000)];
    const payout: Payout = {
      id: "PO-2011",
      amount: amount(9710),
      transactions: [charge("txn-1", 10000, 290, "INV-1")],
    };

    const first = matchPayout(payout, invoices);
    const second = matchPayout(payout, invoices);

    // 100.00 less the fee of 2.90, both times.
    expect(first.allocations).toEqual([{ invoiceId: "INV-1", amount: amount(9710) }]);
    expect(second).toEqual(first);
  });

  it("leaves the invoices and the payout it was given exactly as they were (REQ-RO-002)", () => {
    // Source: constraint C-03. A match is a proposal; the books do not move.
    const invoices = [openInvoice("INV-1", 10000)];
    const payout: Payout = {
      id: "PO-2012",
      amount: amount(9710),
      transactions: [charge("txn-1", 10000, 290, "INV-1")],
    };

    matchPayout(payout, invoices);

    expect(invoices).toEqual([{ id: "INV-1", total: { amountMinor: 10000, currency: "USD" }, status: "open" }]);
    expect(payout.transactions).toEqual([
      {
        id: "txn-1",
        kind: "charge",
        gross: { amountMinor: 10000, currency: "USD" },
        fee: { amountMinor: 290, currency: "USD" },
        invoiceRef: "INV-1",
      },
    ]);
  });

  it("does not write off even one cent that no invoice explains (REQ-RO-004)", () => {
    // Source: constraint C-03, "No automatic write-offs, whatever the amount."
    const oneCent = charge("txn-2", 1, 0);
    const payout: Payout = {
      id: "PO-2013",
      amount: amount(9711),
      transactions: [charge("txn-1", 10000, 290, "INV-1"), oneCent],
    };

    const result = matchPayout(payout, [openInvoice("INV-1", 10000)]);

    expect(result.unmatched).toEqual([oneCent]);
    expect(result.status).toBe("needs_review");
  });

  it("refuses a transaction in a different currency and does not convert it (REQ-MAT-006)", () => {
    const payout: Payout = {
      id: "PO-2014",
      amount: amount(9710),
      transactions: [charge("txn-1", 10000, 290, "INV-1", "EUR")],
    };

    expect(() => matchPayout(payout, [openInvoice("INV-1", 10000)])).toThrow(CurrencyMismatchError);
  });

  it("refuses to match a payout to an invoice in a different currency (REQ-MAT-006)", () => {
    const payout: Payout = {
      id: "PO-2015",
      amount: amount(9710),
      transactions: [charge("txn-1", 10000, 290, "INV-1")],
    };

    expect(() => matchPayout(payout, [openInvoice("INV-1", 10000, "EUR")])).toThrow(CurrencyMismatchError);
  });

  it("refuses to call a payout matched when a cent of it is unaccounted for (REQ-MAT-007)", () => {
    // The lines net to 97.10 but the provider paid 97.11. Every line matches
    // an invoice, so nothing explains the extra cent: the invariant of
    // Listing 6.4 fires.
    const payout: Payout = {
      id: "PO-2016",
      amount: amount(9711),
      transactions: [charge("txn-1", 10000, 290, "INV-1")],
    };

    expect(() => matchPayout(payout, [openInvoice("INV-1", 10000)])).toThrow(UnbalancedError);
  });

  it("matches a payout with no transactions and no money to nothing (REQ-MAT-001)", () => {
    const payout: Payout = { id: "PO-2017", amount: amount(0), transactions: [] };

    expect(matchPayout(payout, [openInvoice("INV-1", 10000)])).toEqual({
      payoutId: "PO-2017",
      allocations: [],
      unmatched: [],
      status: "matched",
    });
  });
});
