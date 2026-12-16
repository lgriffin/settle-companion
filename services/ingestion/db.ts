// services/ingestion/db.ts
// The store the handler imports. The book's Settle uses PostgreSQL; this
// repository keeps everything in memory so it runs with no infrastructure.
//
// From the April 2026 rebuild the store has one write, and it accepts only a
// CompleteReport (Chapter 8, Section 8.3). A CompleteReport can be made only
// by CompleteReport.fromPages, so a partial report has no way in. The older
// write that took a bare list of transactions is kept, for Listings 1.1 and
// 2.1, in history/store-before-rebuild.ts.
import type { Transaction } from "../matching/types";
import type { CompleteReport } from "./provider/complete-report";

export class InMemoryStore {
  private readonly byPayout = new Map<string, CompleteReport>();

  // The one write. Storing a payout again replaces it (REQ-ING-002).
  async storeReport(payoutId: string, report: CompleteReport): Promise<void> {
    this.byPayout.set(payoutId, report);
  }

  // Undefined means nothing was ever stored for this payout.
  transactionsFor(payoutId: string): readonly Transaction[] | undefined {
    return this.byPayout.get(payoutId)?.transactions();
  }

  // Hands a stored payout on in the type normalizePayout accepts. It is the
  // same report that was stored, not one rebuilt from loose transactions.
  completeReportFor(payoutId: string): CompleteReport | undefined {
    return this.byPayout.get(payoutId);
  }

  storedPayoutIds(): string[] {
    return [...this.byPayout.keys()];
  }

  clear(): void {
    this.byPayout.clear();
  }
}

export const db = new InMemoryStore();
