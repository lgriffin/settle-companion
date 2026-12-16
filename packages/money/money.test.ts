// Unit tests for packages/money. Expected values are stated by hand from the
// requirement, never read back from the code.
import { describe, expect, it } from "vitest";
import { addMoney, formatMoney, InvalidMoneyError, money } from "./index";

describe("money", () => {
  // REQ-MON-001: an amount is a whole number of minor units plus a currency code.
  it("holds an amount as whole minor units and a currency code (REQ-MON-001)", () => {
    // 19.90 dollars is 1990 cents.
    expect(money(1990, "USD")).toEqual({ amountMinor: 1990, currency: "USD" });
  });

  // REQ-MON-002: a fraction of a minor unit is refused.
  it("refuses a fraction of a cent (REQ-MON-002)", () => {
    expect(() => money(57.71, "USD")).toThrow(InvalidMoneyError);
  });

  it("refuses an amount that is not a number at all (REQ-MON-002)", () => {
    expect(() => money(Number.NaN, "USD")).toThrow(InvalidMoneyError);
  });

  // REQ-MON-002: an amount with no usable currency is refused.
  it("refuses a missing or malformed currency code (REQ-MON-002)", () => {
    expect(() => money(100, "")).toThrow(InvalidMoneyError);
    expect(() => money(100, "usd")).toThrow(InvalidMoneyError);
    expect(() => money(100, "DOLLARS")).toThrow(InvalidMoneyError);
  });
});

describe("addMoney", () => {
  it("adds two amounts in the same currency (REQ-MON-001)", () => {
    // 10.01 + 0.99 = 11.00
    expect(addMoney(money(1001, "EUR"), money(99, "EUR"))).toEqual({ amountMinor: 1100, currency: "EUR" });
  });

  // REQ-MON-003: amounts in different currencies are never added.
  it("refuses to add amounts in different currencies (REQ-MON-003)", () => {
    expect(() => addMoney(money(100, "EUR"), money(100, "USD"))).toThrow(InvalidMoneyError);
  });
});

describe("formatMoney", () => {
  it("prints an amount for a person to read (REQ-MON-001)", () => {
    // The payout in the worked example of Chapter 4, Section 4.4.
    expect(formatMoney(money(391552, "USD"))).toBe("3,915.52 USD");
    expect(formatMoney(money(-8500, "USD"))).toBe("-85.00 USD");
    expect(formatMoney(money(5, "USD"))).toBe("0.05 USD");
    expect(formatMoney(money(0, "USD"))).toBe("0.00 USD");
  });
});
