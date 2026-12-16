// history/store-before-rebuild.ts
// The store as Listings 1.1 and 2.1 knew it, before the April 2026 rebuild:
// its write accepts any list of transactions, complete or not. That is what
// let the first slice save a partial report. The live store,
// services/ingestion/db.ts, has one write and it accepts only a CompleteReport
// (Chapter 8, Section 8.3), so neither listing could compile against it.
import type { Transaction } from "../services/matching/types";

export class StoreBeforeRebuild {
  private readonly byPayout = new Map<string, Transaction[]>();

  // Nothing here can tell a whole report from the first page of one.
  async insertTransactions(payoutId: string, transactions: Transaction[]): Promise<void> {
    this.byPayout.set(payoutId, [...transactions]);
  }

  // Undefined means nothing was ever stored for this payout.
  transactionsFor(payoutId: string): readonly Transaction[] | undefined {
    return this.byPayout.get(payoutId);
  }

  storedPayoutIds(): string[] {
    return [...this.byPayout.keys()];
  }

  clear(): void {
    this.byPayout.clear();
  }
}

export const db = new StoreBeforeRebuild();
