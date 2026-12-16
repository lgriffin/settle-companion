// services/matching/matcher.confirmed-properties.test.ts
// Listing 8.3 (matcher.properties.test.ts) holds Elena's own rule, "nothing
// vanishes". Chapter 8, Section 8.4 says she also confirmed three of the
// candidate properties as written. The book does not show those tests; these
// are this repository's versions.
import fc from "fast-check";
import { expect, test } from "vitest";
import { matchPayout } from "./matcher";
import { invoiceArb, payoutArb } from "./testing/arbitraries";
import type { Invoice, Payout } from "./types";

// Source: candidate 2, confirmed by Elena (Chapter 8, Section 8.4). REQ-MAT-002.
function noInvoiceOverAllocated(payout: Payout, invoices: Invoice[]): void {
  const result = matchPayout(payout, invoices);
  for (const allocation of result.allocations) {
    // An allocation always names exactly one open invoice.
    const named = invoices.filter((i) => i.id === allocation.invoiceId && i.status === "open");
    expect(named.length).toBe(1);
    expect(allocation.amount.amountMinor).toBeLessThanOrEqual(named[0].total.amountMinor);
    expect(allocation.amount.amountMinor).toBeGreaterThanOrEqual(0);
  }
}

test("matchPayout never allocates more to an invoice than its total (REQ-MAT-002)", () => {
  fc.assert(fc.property(payoutArb, fc.array(invoiceArb), noInvoiceOverAllocated));
});

// Source: candidate 3, confirmed by Elena (Chapter 8, Section 8.4). REQ-MAT-003.
function orderDoesNotMatter(payout: Payout, invoices: Invoice[]): void {
  const forwards = matchPayout(payout, invoices);
  const backwards = matchPayout(payout, [...invoices].reverse());
  expect(backwards).toEqual(forwards);
}

test("matchPayout does not depend on the order the invoices are supplied in (REQ-MAT-003)", () => {
  fc.assert(fc.property(payoutArb, fc.array(invoiceArb), orderDoesNotMatter));
});

// Source: candidate 4, confirmed by Elena (Chapter 8, Section 8.4). REQ-MAT-004.
function secondMatchChangesNothing(payout: Payout, invoices: Invoice[]): void {
  const payoutBefore = structuredClone(payout);
  const invoicesBefore = structuredClone(invoices);
  const first = matchPayout(payout, invoices);
  const second = matchPayout(payout, invoices);
  expect(second).toEqual(first);
  // Matching is a proposal: it leaves what it was given alone (REQ-RO-002).
  expect(payout).toEqual(payoutBefore);
  expect(invoices).toEqual(invoicesBefore);
}

test("matching the same payout a second time changes nothing (REQ-MAT-004, REQ-RO-002)", () => {
  fc.assert(fc.property(payoutArb, fc.array(invoiceArb), secondMatchChangesNothing));
});

// A guard on the generators themselves. A property that only ever sees payouts
// with nothing matched would pass and prove nothing.
test("the generators produce payouts that match, and payouts that leave something unmatched", () => {
  const samples = fc.sample(fc.tuple(payoutArb, fc.array(invoiceArb)), { numRuns: 500, seed: 20260608 });
  let withAllocations = 0;
  let withUnmatched = 0;
  for (const [payout, invoices] of samples) {
    const result = matchPayout(payout, invoices);
    if (result.allocations.length > 0) withAllocations++;
    if (result.unmatched.length > 0) withUnmatched++;
  }
  expect(withAllocations).toBeGreaterThan(50);
  expect(withUnmatched).toBeGreaterThan(50);
});
