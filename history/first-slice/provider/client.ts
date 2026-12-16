// history/first-slice/provider/client.ts
// Listing 1.1 imports "./provider/client". This file points that import at
// the live provider client, so the listing can stay unchanged.
export { provider, useProvider } from "../../../services/ingestion/provider/client";
export type { Transaction } from "../../../services/ingestion/provider/client";
