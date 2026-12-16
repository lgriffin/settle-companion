// services/matching/settled-total.ts, with the fix beside the original
import { Money } from "@settle/money";

// As the coding agent wrote it: convert each amount, then add.
export function totalPerTransaction(amounts: Money[], rate: number, target: string): Money {
  let totalMinor = 0;
  for (const amount of amounts) {
    totalMinor += Math.round(amount.amountMinor * rate); // rounds once per transaction
  }
  return { amountMinor: totalMinor, currency: target };
}

// As the provider does it (REQ-MAT-011): add first, convert the total, round once.
export function totalPerPayout(amounts: Money[], rate: number, target: string): Money {
  let sourceMinor = 0;
  for (const amount of amounts) {
    sourceMinor += amount.amountMinor;
  }
  return { amountMinor: Math.round(sourceMinor * rate), currency: target };
}
