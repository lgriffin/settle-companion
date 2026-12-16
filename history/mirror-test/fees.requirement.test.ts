// history/mirror-test/fees.requirement.test.ts
//
// One test derived from the requirement, not from the code. The fee function
// of Listing 8.1 FAILS it, while the generated test beside it passes.
// Run both with `npm run mirror-test`. This file is not part of `npm test`;
// the same requirement is verified against the corrected function in
// services/matching/fees.test.ts.
import { expect, test } from "vitest";
import { transactionFee } from "./fees";

test("REQ-MAT-010: rounds a transaction's fee to the nearest cent, as the provider does", () => {
  // Source: the provider's fee rule, and Chapter 8, Section 8.1. A charge of
  // 19.90 at 2.9 percent is an exact fee of 57.71 cents; the provider takes 58.
  const fee = transactionFee({ amountMinor: 1990, currency: "USD" }, 290);
  expect(fee.amountMinor).toBe(58);
});
