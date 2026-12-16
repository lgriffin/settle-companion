// services/ingestion/provider/fake.ts
// An in-memory stand-in for the payment provider, for tests and the demo.
//
// Chapter 8 warns about "fakes that agree with the code": a stand-in written
// to behave the way the code expects. This one does the opposite. It replays
// exactly the pages it is given, so a test can script anything the provider's
// guide says can happen, including a short page with hasMore: true and no
// cursor.
import type { ProviderClient, ProviderPage } from "./types";

export interface RecordedCall {
  payoutId: string;
  cursor?: string;
}

export class FakeProvider implements ProviderClient {
  readonly calls: RecordedCall[] = [];
  private readonly reports = new Map<string, ProviderPage[]>();

  // Scripts the pages the provider will send for one payout, in order.
  willSend(payoutId: string, pages: ProviderPage[]): void {
    this.reports.set(payoutId, pages);
  }

  async fetchReport(payoutId: string, cursor?: string): Promise<ProviderPage> {
    this.calls.push({ payoutId, cursor });
    const pages = this.reports.get(payoutId);
    if (pages === undefined) throw new Error(`fake provider: unknown payout ${payoutId}`);

    // No cursor asks for the first page. A cursor asks for the page that
    // follows the page which handed that cursor out.
    let index = 0;
    if (cursor !== undefined) {
      index = pages.findIndex((page) => page.cursor === cursor) + 1;
      if (index === 0) throw new Error(`fake provider: unknown cursor ${cursor}`);
    }
    const page = pages[index];
    if (page === undefined) throw new Error(`fake provider: no page after cursor ${cursor}`);
    return page;
  }
}
