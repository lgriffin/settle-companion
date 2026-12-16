// Unit tests for allocateFee (Listing 6.3).
// Every expected value below is worked out by hand from Elena's rounding rule
// of 2026-04-30 (REQ-MAT-005): each share is rounded down, and the whole
// remainder goes to the largest invoice. None is read back from the code.
import { describe, expect, it } from "vitest";
import { allocateFee } from "./allocate";
import { UnbalancedError } from "./errors";
import { amount, openInvoice } from "./testing/builders";

describe("allocateFee", () => {
  it("gives a single invoice the whole fee (REQ-MAT-005)", () => {
    const shares = allocateFee(amount(290), [openInvoice("INV-1", 10000)]);
    expect(shares).toEqual([{ invoiceId: "INV-1", amount: amount(290) }]);
  });

  it("gives the remainder to the largest invoice when the shares do not divide evenly (REQ-MAT-005)", () => {
    // Fee 1.01 across invoices of 50.00, 30.00 and 20.00 (total 100.00).
    // Exact shares: 50.5, 30.3 and 20.2 cents. Rounded down: 50, 30, 20 = 100.
    // One cent is left over and goes to the largest invoice: 51, 30, 20.
    const shares = allocateFee(amount(101), [
      openInvoice("INV-A", 5000),
      openInvoice("INV-B", 3000),
      openInvoice("INV-C", 2000),
    ]);
    expect(shares).toEqual([
      { invoiceId: "INV-A", amount: amount(51) },
      { invoiceId: "INV-B", amount: amount(30) },
      { invoiceId: "INV-C", amount: amount(20) },
    ]);
  });

  it("gives the remainder to the largest invoice wherever it sits in the list (REQ-MAT-005)", () => {
    // The same split with the largest invoice last.
    const shares = allocateFee(amount(101), [
      openInvoice("INV-C", 2000),
      openInvoice("INV-B", 3000),
      openInvoice("INV-A", 5000),
    ]);
    expect(shares).toEqual([
      { invoiceId: "INV-C", amount: amount(20) },
      { invoiceId: "INV-B", amount: amount(30) },
      { invoiceId: "INV-A", amount: amount(51) },
    ]);
  });

  it("never loses a cent: the shares sum exactly to the fee (REQ-MAT-005)", () => {
    // Fee 1.00 across three invoices of 10.00. Exact shares: 33.33 cents each.
    // Rounded down: 33 + 33 + 33 = 99. The remaining cent goes to one invoice,
    // so the shares are 34, 33 and 33 in some order and sum to 100.
    const shares = allocateFee(amount(100), [
      openInvoice("INV-1", 1000),
      openInvoice("INV-2", 1000),
      openInvoice("INV-3", 1000),
    ]);
    const cents = shares.map((share) => share.amount.amountMinor).sort();
    expect(cents).toEqual([33, 33, 34]);
  });

  it("allocates nothing when the fee is zero (REQ-MAT-005)", () => {
    const shares = allocateFee(amount(0), [openInvoice("INV-1", 5000), openInvoice("INV-2", 3000)]);
    expect(shares).toEqual([
      { invoiceId: "INV-1", amount: amount(0) },
      { invoiceId: "INV-2", amount: amount(0) },
    ]);
  });

  it("keeps the fee's currency on every share (REQ-MAT-005)", () => {
    const shares = allocateFee(amount(290, "EUR"), [openInvoice("INV-1", 10000, "EUR")]);
    expect(shares[0].amount.currency).toBe("EUR");
  });

  it("refuses an empty list of invoices, because there is no total to split against (REQ-MAT-005)", () => {
    expect(() => allocateFee(amount(290), [])).toThrow(UnbalancedError);
  });
});
