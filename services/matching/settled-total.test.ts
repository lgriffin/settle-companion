// Unit tests for Listing 7.4. The expected values are the ones the chapter
// works out in prose, and the provider's rule comes from its integration guide.
import { expect, test } from "vitest";
import { totalPerPayout, totalPerTransaction } from "./settled-total";

// Source: Chapter 7, Section 7.4: "Take three charges of 10.01 euros at a rate of 1.25."
const threeCharges = [
  { amountMinor: 1001, currency: "EUR" },
  { amountMinor: 1001, currency: "EUR" },
  { amountMinor: 1001, currency: "EUR" },
];

test("converts the total once per payout and rounds once, as the provider does (REQ-MAT-011)", () => {
  // 30.03 euros at 1.25 is 3753.75 cents, rounded once: 37.54 dollars.
  expect(totalPerPayout(threeCharges, 1.25, "USD")).toEqual({ amountMinor: 3754, currency: "USD" });
});

test("the per-transaction conversion the agent wrote is one cent short on the same payout (REQ-MAT-011)", () => {
  // Each 10.01 becomes 1251.25 cents and rounds down to 1251; three of them
  // are 37.53 dollars. This is the defect, pinned so nobody mistakes it for the rule.
  expect(totalPerTransaction(threeCharges, 1.25, "USD")).toEqual({ amountMinor: 3753, currency: "USD" });
});
