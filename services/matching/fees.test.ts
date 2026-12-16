// Unit tests for the corrected fee calculation.
// Compare history/mirror-test/fees.test.ts (Listing 8.1), where the expected
// value was "what the function returned when the test was written".
import { expect, test } from "vitest";
import { transactionFee } from "./fees";

test("rounds a transaction's fee to the nearest cent, as the provider does (REQ-MAT-010)", () => {
  // Source: Chapter 8, Section 8.1. A charge of 19.90 at 2.9 percent is an
  // exact fee of 57.71 cents, "so the provider takes 58 cents".
  const fee = transactionFee({ amountMinor: 1990, currency: "USD" }, 290);
  expect(fee).toEqual({ amountMinor: 58, currency: "USD" });
});

test("rounds down when the fraction is under half a cent (REQ-MAT-010)", () => {
  // 10.10 at 2.9 percent is 29.29 cents; the nearest cent is 29.
  const fee = transactionFee({ amountMinor: 1010, currency: "USD" }, 290);
  expect(fee.amountMinor).toBe(29);
});

test("agrees with the fees in the worked example of Chapter 4 (REQ-MAT-010)", () => {
  // Source: Chapter 4, Section 4.4: gross sales of 4,120.00, fees of 119.48.
  const fee = transactionFee({ amountMinor: 412000, currency: "USD" }, 290);
  expect(fee.amountMinor).toBe(11948);
});
