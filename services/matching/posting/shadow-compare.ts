// services/matching/posting/shadow-compare.ts
import type { Money } from "@settle/money";

export interface MonthTotal {
  month: string; // for example "2027-03"
  total: Money;
}

export interface Drift {
  month: string;
  currency: string;
  driftMinor: number; // shadow total minus ledger total, in minor units
}

// The reference is the closed ledger, not the old job's output. The ledger
// also holds whatever else posts to these accounts, known or not.
export function findDrift(ledger: MonthTotal[], shadow: MonthTotal[]): Drift[] {
  const drifts: Drift[] = [];
  for (const actual of ledger) {
    const currency = actual.total.currency;
    const candidate = shadow.find(
      (s) => s.month === actual.month && s.total.currency === currency,
    );
    if (candidate === undefined) {
      drifts.push({ month: actual.month, currency, driftMinor: -actual.total.amountMinor });
      continue;
    }
    const driftMinor = candidate.total.amountMinor - actual.total.amountMinor;
    if (driftMinor !== 0) {
      drifts.push({ month: actual.month, currency, driftMinor });
    }
  }
  return drifts;
}
