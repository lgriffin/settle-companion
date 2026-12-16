// services/ingestion/provider/types.ts
import type { Transaction } from "../../matching/types";

// One page of a payout report, in the shape the provider documents.
// A short page with hasMore: true is a "partial response" (Appendix C of the
// provider's integration guide). It is a documented state, not a surprise.
export interface ProviderPage {
  transactions: Transaction[];
  hasMore: boolean;
  cursor?: string; // where the next page starts, when there is one
}

// Everything Settle may ask of the provider. There is one operation and it
// only reads (constraint C-02: Settle never moves funds).
export interface ProviderClient {
  fetchReport(payoutId: string, cursor?: string): Promise<ProviderPage>;
}
