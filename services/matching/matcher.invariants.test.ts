// services/matching/matcher.invariants.test.ts
// Tests for the invariants of Listing 6.4. The real `allocate` never returns
// a result that breaks them, which is the idea: they guard against the next
// change to it. So these tests swap `allocate` for a broken one and check
// that matchPayout fails loudly instead of passing the result on.
import { expect, test, vi } from "vitest";
import { allocate } from "./allocate";
import { CurrencyMismatchError, UnbalancedError } from "./errors";
import { matchPayout } from "./matcher";
import { amount, charge, openInvoice } from "./testing/builders";
import type { Payout } from "./types";

// Replaces every export of ./allocate with a stub this file controls.
vi.mock("./allocate");

const invoices = [openInvoice("INV-1", 5000), openInvoice("INV-2", 5000)];
// Two sales of 50.00 with fees of 1.01 in all: the provider paid 98.99.
const payout: Payout = {
  id: "PO-6001",
  amount: amount(9899),
  transactions: [charge("txn-1", 5000, 50, "INV-1"), charge("txn-2", 5000, 51, "INV-2")],
};

test("stops the April defect: shares that miss the payout by a cent cannot be called matched (REQ-MAT-007)", () => {
  // Chapter 6: the first allocator rounded each share separately and never
  // reconciled the remainder. Here that leaves 49.50 + 49.50 = 99.00 against 98.99.
  vi.mocked(allocate).mockReturnValue({
    payoutId: "PO-6001",
    allocations: [
      { invoiceId: "INV-1", amount: amount(4950) },
      { invoiceId: "INV-2", amount: amount(4950) },
    ],
    unmatched: [],
    status: "matched",
  });

  expect(() => matchPayout(payout, invoices)).toThrow(UnbalancedError);
});

test("refuses a negative allocation, even when the total happens to balance (REQ-MAT-007)", () => {
  // 99.99 - 1.00 = 98.99: the sum is right and one invoice is below zero.
  vi.mocked(allocate).mockReturnValue({
    payoutId: "PO-6001",
    allocations: [
      { invoiceId: "INV-1", amount: amount(9999) },
      { invoiceId: "INV-2", amount: amount(-100) },
    ],
    unmatched: [],
    status: "matched",
  });

  expect(() => matchPayout(payout, invoices)).toThrow(UnbalancedError);
});

test("refuses an allocation in a different currency from the payout (REQ-MAT-006)", () => {
  vi.mocked(allocate).mockReturnValue({
    payoutId: "PO-6001",
    allocations: [{ invoiceId: "INV-1", amount: amount(9899, "EUR") }],
    unmatched: [],
    status: "matched",
  });

  expect(() => matchPayout(payout, invoices)).toThrow(CurrencyMismatchError);
});

test("lets a balanced result through unchanged (REQ-MAT-007)", () => {
  // 49.49 + 49.50 = 98.99.
  const balanced = {
    payoutId: "PO-6001",
    allocations: [
      { invoiceId: "INV-1", amount: amount(4949) },
      { invoiceId: "INV-2", amount: amount(4950) },
    ],
    unmatched: [],
    status: "matched" as const,
  };
  vi.mocked(allocate).mockReturnValue(balanced);

  expect(matchPayout(payout, invoices)).toBe(balanced);
});
