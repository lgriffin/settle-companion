// services/ingestion/handler.ts
// The handler as rebuilt in April 2026 (Chapter 8, Section 8.3). It fetches
// pages the way Sarah's sketch in Listing 2.1 did, and stops in the same two
// places. What changed is what it hands on: the pages go to
// CompleteReport.fromPages, and the store's one write accepts nothing else.
// Listing 1.1 is in history/first-slice/ and Listing 2.1 in history/stop-sketch/.
import { db } from "./db";
import { provider } from "./provider/client";
import { CompleteReport } from "./provider/complete-report";
import type { ProviderPage } from "./provider/types";

const MAX_PAGES = 50; // a report that never ends is abnormal too (REQ-ING-004)

export async function ingestPayout(payoutId: string): Promise<number> {
  const pages: ProviderPage[] = [];
  let cursor: string | undefined = undefined;

  for (let pageNumber = 1; pageNumber <= MAX_PAGES; pageNumber++) {
    const page: ProviderPage = await provider.fetchReport(payoutId, cursor);
    pages.push(page);

    if (!page.hasMore) {
      // The provider has said "that is all" (REQ-ING-001). fromPages checks
      // that for itself, and only what it returns can be stored (REQ-ING-002).
      const report = CompleteReport.fromPages(pages);
      await db.storeReport(payoutId, report);
      return report.transactions().length;
    }
    if (page.cursor === undefined) {
      // More is promised and there is no way to fetch it. Stop; store nothing
      // (REQ-ING-003).
      throw new Error(`Payout ${payoutId}: partial report with no cursor`);
    }
    cursor = page.cursor;
  }
  throw new Error(`Payout ${payoutId}: still incomplete after ${MAX_PAGES} pages`);
}
