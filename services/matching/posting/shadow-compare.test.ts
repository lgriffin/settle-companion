// Unit tests for Listing 12.3. Drift is "shadow total minus ledger total, in
// minor units", so each expected value is a subtraction done by hand.
import { describe, expect, it } from "vitest";
import { findDrift } from "./shadow-compare";

describe("findDrift", () => {
  it("reports nothing when the shadow run agrees with the closed ledger", () => {
    const ledger = [{ month: "2027-03", total: { amountMinor: 1250000, currency: "USD" } }];
    const shadow = [{ month: "2027-03", total: { amountMinor: 1250000, currency: "USD" } }];

    expect(findDrift(ledger, shadow)).toEqual([]);
  });

  it("reports the difference for the month and currency that disagree", () => {
    // Ledger 9,000.00 EUR; shadow 8,999.58 EUR; drift is -0.42 EUR.
    const ledger = [
      { month: "2027-03", total: { amountMinor: 1250000, currency: "USD" } },
      { month: "2027-03", total: { amountMinor: 900000, currency: "EUR" } },
    ];
    const shadow = [
      { month: "2027-03", total: { amountMinor: 1250000, currency: "USD" } },
      { month: "2027-03", total: { amountMinor: 899958, currency: "EUR" } },
    ];

    expect(findDrift(ledger, shadow)).toEqual([{ month: "2027-03", currency: "EUR", driftMinor: -42 }]);
  });

  it("counts a month the shadow run never produced as drift of the whole ledger total", () => {
    const ledger = [{ month: "2027-04", total: { amountMinor: 500, currency: "USD" } }];

    expect(findDrift(ledger, [])).toEqual([{ month: "2027-04", currency: "USD", driftMinor: -500 }]);
  });
});
