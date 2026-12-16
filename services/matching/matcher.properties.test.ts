// services/matching/matcher.properties.test.ts
import fc from "fast-check";
import { expect, test } from "vitest";
import { matchPayout } from "./matcher";
import { invoiceArb, payoutArb } from "./testing/arbitraries";
import type { Invoice, Payout, Transaction } from "./types";

// What one transaction adds to the payout, net of the provider's fee.
// Refunds and chargebacks take their net amount back out.
function signedNet(t: Transaction): number {
  const net = t.gross.amountMinor - t.fee.amountMinor;
  if (t.kind === "charge") return net;
  return -net;
}

// The rule, checked for one generated payout and list of invoices.
function everyCentAccounted(payout: Payout, invoices: Invoice[]): void {
  const result = matchPayout(payout, invoices);
  const paidOut = payout.amount.amountMinor; // already net of fees
  let accounted = 0;
  for (const allocation of result.allocations) {
    accounted += allocation.amount.amountMinor;
  }
  for (const transaction of result.unmatched) {
    accounted += signedNet(transaction);
  }
  expect(accounted).toBe(paidOut);
}

// Source: Elena. Constraint C-07 and REQ-MAT-001: every cent is allocated or shown.
test("matchPayout accounts for every cent the provider paid out", () => {
  const rule = fc.property(payoutArb, fc.array(invoiceArb), everyCentAccounted);
  fc.assert(rule);
});
