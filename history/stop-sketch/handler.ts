// services/ingestion/handler.ts
// A sketch from Friday, February 13, 2026. Compare Listing 1.1.
import { db } from "./db";
import { provider, Transaction } from "./provider/client";

// The same shape as in Listing 1.1.
interface ProviderPage {
  transactions: Transaction[];
  hasMore: boolean;
  cursor?: string;
}

const MAX_PAGES = 50; // a report that never ends is abnormal too

export async function ingestPayout(payoutId: string): Promise<number> {
  let transactions: Transaction[] = [];
  let cursor: string | undefined = undefined;

  for (let pageNumber = 1; pageNumber <= MAX_PAGES; pageNumber++) {
    const page: ProviderPage = await provider.fetchReport(payoutId, cursor);
    transactions = transactions.concat(page.transactions);

    if (!page.hasMore) {
      // The only place anything is saved: after the provider says "that is all".
      await db.insertTransactions(payoutId, transactions);
      return transactions.length;
    }
    if (page.cursor === undefined) {
      // More is promised and there is no way to fetch it. Stop; save nothing.
      throw new Error(`Payout ${payoutId}: partial report with no cursor`);
    }
    cursor = page.cursor;
  }
  throw new Error(`Payout ${payoutId}: still incomplete after ${MAX_PAGES} pages`);
}
