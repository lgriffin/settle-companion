// services/matching/fees.ts
import type { Money } from "@settle/money";

// feeBps is the provider's rate in basis points: 290 means 2.9 percent.
export function transactionFee(gross: Money, feeBps: number): Money {
  const exact = (gross.amountMinor * feeBps) / 10000;
  // A fee is a whole number of cents, so the fraction has to go somewhere.
  return { amountMinor: Math.floor(exact), currency: gross.currency };
}
