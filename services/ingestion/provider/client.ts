// services/ingestion/provider/client.ts
// The provider client the handler imports. This repository makes no network
// calls, so the client forwards to whichever ProviderClient has been plugged
// in with useProvider(): the in-memory fake in tests and in the demo.
import type { ProviderClient, ProviderPage } from "./types";

// The handler listings import Transaction from here.
export type { Transaction } from "../../matching/types";

let current: ProviderClient | undefined = undefined;

export function useProvider(client: ProviderClient): void {
  current = client;
}

export const provider: ProviderClient = {
  fetchReport(payoutId: string, cursor?: string): Promise<ProviderPage> {
    if (current === undefined) {
      return Promise.reject(new Error("no provider configured: call useProvider() first"));
    }
    return current.fetchReport(payoutId, cursor);
  },
};
