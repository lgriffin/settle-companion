// services/ingestion/provider/complete-report.ts
import type { Transaction } from "../../matching/types";
import type { ProviderPage } from "./types";

export class PartialReportError extends Error {}

export class CompleteReport {
  private readonly items: readonly Transaction[];

  // Private, so fromPages is the only way to make a CompleteReport.
  private constructor(items: readonly Transaction[]) {
    this.items = items;
  }

  static fromPages(pages: ProviderPage[]): CompleteReport {
    const last = pages[pages.length - 1];
    // REQ-ING-005: no pages at all, or a last page that says more are coming.
    if (last === undefined || last.hasMore) {
      throw new PartialReportError("the provider's report is incomplete");
    }
    const all: Transaction[] = [];
    for (const page of pages) {
      for (const transaction of page.transactions) {
        all.push(transaction);
      }
    }
    return new CompleteReport(all);
  }

  transactions(): readonly Transaction[] {
    return this.items;
  }
}
