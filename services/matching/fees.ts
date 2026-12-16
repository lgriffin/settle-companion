// services/matching/fees.ts
// The corrected fee calculation. Listing 8.1 shows the version that rounded
// down, with the generated test that mirrored it; both are kept in
// history/mirror-test/. The provider rounds each transaction's fee to the
// nearest cent, so this version does too.
import type { Money } from "@settle/money";

// feeBps is the provider's rate in basis points: 290 means 2.9 percent.
export function transactionFee(gross: Money, feeBps: number): Money {
  const exact = (gross.amountMinor * feeBps) / 10000;
  // Nearest cent, as the provider's integration guide says.
  return { amountMinor: Math.round(exact), currency: gross.currency };
}
