// services/ingestion/normalize.ts
// The boundary where untrusted provider data becomes a Payout the matching
// engine can trust (Chapter 8, Section 8.3). It takes a CompleteReport, so a
// partial report cannot reach it, and it refuses any amount without a usable
// currency instead of filling one in (the defect of Chapter 9's opening).
import { InvalidMoneyError, money } from "@settle/money";
import type { Money } from "@settle/money";
import type { Payout, Transaction } from "../matching/types";
import type { CompleteReport } from "./provider/complete-report";

// The payout as the provider announces it. Nothing here is trusted yet.
export interface RawPayout {
  id: string;
  amountMinor?: number;
  currency?: string;
}

export class InvalidPayoutError extends Error {}

// Rebuilds an amount through money(), which refuses fractions of a cent and
// missing or malformed currency codes.
function checked(what: string, amount: Partial<Money> | undefined): Money {
  try {
    return money(amount?.amountMinor ?? Number.NaN, amount?.currency ?? "");
  } catch (error) {
    if (error instanceof InvalidMoneyError) {
      throw new InvalidPayoutError(`${what}: ${error.message}`);
    }
    throw error;
  }
}

export function normalizePayout(raw: RawPayout, report: CompleteReport): Payout {
  const amount = checked(`Payout ${raw.id}`, raw);
  const transactions: Transaction[] = [];
  for (const line of report.transactions()) {
    const where = `Payout ${raw.id}, transaction ${line.id}`;
    // A missing currency is refused here. It is never copied from the payout.
    const gross = checked(`${where}, gross`, line.gross);
    const fee = checked(`${where}, fee`, line.fee);
    transactions.push({ ...line, gross, fee });
  }
  return { id: raw.id, amount, transactions };
}
