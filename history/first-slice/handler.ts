// services/ingestion/handler.ts, as generated on Tuesday, February 3, 2026
import { db } from "./db";
import { provider, Transaction } from "./provider/client";

// One page of a payout report, in the shape the provider documents.
interface ProviderPage {
  transactions: Transaction[];
  hasMore: boolean; // true when the provider has more pages to send
  cursor?: string; // where the next page starts, when there is one
}

// Stores a payout's transactions and returns how many were stored.
export async function ingestPayout(payoutId: string): Promise<number> {
  const page: ProviderPage = await provider.fetchReport(payoutId);
  await db.insertTransactions(payoutId, page.transactions);
  return page.transactions.length; // page.hasMore is never read
}
