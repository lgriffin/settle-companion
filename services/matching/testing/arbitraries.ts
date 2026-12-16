// services/matching/testing/arbitraries.ts
// Generators of random but valid payouts and invoices for the property tests
// (Chapter 8, Section 8.4). "Valid" means what the provider's guide and the
// constraints document promise, not what the matching code happens to accept:
//   - every amount is whole minor units in one currency;
//   - a payout is net (constraint C-05): its amount is the sum of its charges
//     less fees, minus its refunds and chargebacks less the fees returned.
import fc from "fast-check";
import type { Invoice, Payout, Transaction } from "../types";

const CURRENCY = "USD";

// A small pool of ids, so that generated transactions often name a generated
// invoice, sometimes name one that is not in the list, and sometimes meet two
// invoices with the same id.
const INVOICE_IDS = ["INV-1", "INV-2", "INV-3", "INV-4", "INV-5"];

export const invoiceArb: fc.Arbitrary<Invoice> = fc
  .tuple(
    fc.constantFrom(...INVOICE_IDS),
    fc.integer({ min: 1, max: 500_000 }),
    // Mostly open; the engine must also cope with invoices that are not.
    fc.constantFrom<Invoice["status"]>("open", "open", "open", "matched", "needs_review"),
  )
  .map(([id, totalMinor, status]) => ({
    id,
    total: { amountMinor: totalMinor, currency: CURRENCY },
    status,
  }));

// One line of a report, before it has an id.
const lineArb = fc
  .tuple(
    fc.constantFrom<Transaction["kind"]>("charge", "charge", "charge", "refund", "chargeback"),
    fc.integer({ min: 1, max: 500_000 }), // gross, in cents
    fc.integer({ min: 0, max: 500 }), // fee rate in basis points, up to 5 percent
    fc.option(fc.constantFrom(...INVOICE_IDS, "INV-UNKNOWN"), { nil: undefined }),
  )
  .map(([kind, grossMinor, feeBps, invoiceRef]) => {
    const feeMinor = Math.round((grossMinor * feeBps) / 10000);
    return { kind, grossMinor, feeMinor, invoiceRef };
  });

export const payoutArb: fc.Arbitrary<Payout> = fc
  .tuple(fc.integer({ min: 1, max: 9999 }), fc.array(lineArb, { maxLength: 8 }))
  .map(([number, lines]) => {
    let netMinor = 0;
    const transactions: Transaction[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const transaction: Transaction = {
        id: `txn-${i + 1}`,
        kind: line.kind,
        gross: { amountMinor: line.grossMinor, currency: CURRENCY },
        fee: { amountMinor: line.feeMinor, currency: CURRENCY },
      };
      if (line.invoiceRef !== undefined) transaction.invoiceRef = line.invoiceRef;
      transactions.push(transaction);
      // The provider's own sum: charges add their net, the others take it back.
      const net = line.grossMinor - line.feeMinor;
      netMinor += line.kind === "charge" ? net : -net;
    }
    return {
      id: `PO-${number}`,
      amount: { amountMinor: netMinor, currency: CURRENCY },
      transactions,
    };
  })
  // The provider does not send a payout for less than nothing.
  .filter((payout) => payout.amount.amountMinor >= 0);
