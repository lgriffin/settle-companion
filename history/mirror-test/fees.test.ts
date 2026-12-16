// services/matching/fees.test.ts, generated in the same session
import { expect, test } from "vitest";
import { transactionFee } from "./fees";

test("calculates the fee for a card charge", () => {
  const fee = transactionFee({ amountMinor: 1990, currency: "USD" }, 290);
  // 57 is what the function returned when the test was written.
  expect(fee.amountMinor).toBe(57);
});
