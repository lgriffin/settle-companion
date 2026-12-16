// services/ingestion/handler.test.ts
// Tests derived from the requirements in requirements/ingestion.md, which in
// turn come from Appendix C of the provider's integration guide and from
// constraint C-01. They were written from those sources, not from handler.ts.
// The provider is faked through its interface and replays exactly the pages
// each test scripts.
import { beforeEach, describe, expect, it } from "vitest";
import { charge } from "../matching/testing/builders";
import { db } from "./db";
import { ingestPayout } from "./handler";
import { provider, useProvider } from "./provider/client";
import { FakeProvider } from "./provider/fake";
import type { ProviderPage } from "./provider/types";

let fake: FakeProvider;

beforeEach(() => {
  fake = new FakeProvider();
  useProvider(fake);
  db.clear();
});

describe("ingestPayout", () => {
  it("stores a report that arrives as a single complete page (REQ-ING-002)", async () => {
    const lines = [charge("txn-1", 10000, 290), charge("txn-2", 4000, 116)];
    fake.willSend("PO-1", [{ transactions: lines, hasMore: false }]);

    const stored = await ingestPayout("PO-1");

    expect(stored).toBe(2);
    expect(db.transactionsFor("PO-1")).toEqual(lines);
  });

  it("fetches every page until the provider says no more remain (REQ-ING-001)", async () => {
    // Three pages: two lines, one line (a short page), two lines.
    const first = [charge("txn-1", 10000, 290), charge("txn-2", 4000, 116)];
    const second = [charge("txn-3", 2500, 73)];
    const third = [charge("txn-4", 1990, 58), charge("txn-5", 500, 15)];
    fake.willSend("PO-2", [
      { transactions: first, hasMore: true, cursor: "page-2" },
      { transactions: second, hasMore: true, cursor: "page-3" },
      { transactions: third, hasMore: false },
    ]);

    const stored = await ingestPayout("PO-2");

    // 2 + 1 + 2 lines, all five kept, in the provider's order (C-01).
    expect(stored).toBe(5);
    expect(db.transactionsFor("PO-2")?.map((line) => line.id)).toEqual(["txn-1", "txn-2", "txn-3", "txn-4", "txn-5"]);
    // One request per page, each carrying the cursor the page before handed out.
    expect(fake.calls).toEqual([
      { payoutId: "PO-2", cursor: undefined },
      { payoutId: "PO-2", cursor: "page-2" },
      { payoutId: "PO-2", cursor: "page-3" },
    ]);
  });

  it("stops, stores nothing and names the payout when a page promises more but carries no cursor (REQ-ING-003)", async () => {
    // The partial response of Monday, February 9, 2026.
    fake.willSend("PO-3", [{ transactions: [charge("txn-1", 10000, 290)], hasMore: true }]);

    await expect(ingestPayout("PO-3")).rejects.toThrow("PO-3");

    // "Stop" means stop: the one page is all the provider was asked for.
    expect(fake.calls.length).toBe(1);
    expect(db.transactionsFor("PO-3")).toBeUndefined();
    expect(db.storedPayoutIds()).toEqual([]);
  });

  it("stores nothing from the earlier pages when a later page is the one with no cursor (REQ-ING-003, REQ-ING-002)", async () => {
    fake.willSend("PO-4", [
      { transactions: [charge("txn-1", 10000, 290)], hasMore: true, cursor: "page-2" },
      { transactions: [charge("txn-2", 4000, 116)], hasMore: true },
    ]);

    await expect(ingestPayout("PO-4")).rejects.toThrow("PO-4");

    // Two pages were sent, so two were asked for, and then ingestion stopped.
    expect(fake.calls.length).toBe(2);
    expect(db.transactionsFor("PO-4")).toBeUndefined();
  });

  it("stops after 50 pages, stores nothing and names the payout when the report never ends (REQ-ING-004)", async () => {
    // Sixty pages, every one of them promising another.
    const pages: ProviderPage[] = [];
    for (let n = 1; n <= 60; n++) {
      pages.push({ transactions: [charge(`txn-${n}`, 100, 3)], hasMore: true, cursor: `page-${n + 1}` });
    }
    fake.willSend("PO-5", pages);

    await expect(ingestPayout("PO-5")).rejects.toThrow("PO-5");

    // The requirement says 50 pages, so 50 requests and not one more.
    expect(fake.calls.length).toBe(50);
    expect(db.transactionsFor("PO-5")).toBeUndefined();
  });

  it("accepts a report that completes exactly on its fiftieth page (REQ-ING-004, REQ-ING-001)", async () => {
    const pages: ProviderPage[] = [];
    for (let n = 1; n <= 49; n++) {
      pages.push({ transactions: [charge(`txn-${n}`, 100, 3)], hasMore: true, cursor: `page-${n + 1}` });
    }
    pages.push({ transactions: [charge("txn-50", 100, 3)], hasMore: false });
    fake.willSend("PO-6", pages);

    // Fifty pages of one line each.
    expect(await ingestPayout("PO-6")).toBe(50);
  });

  it("asks the provider for nothing except payout reports (REQ-RO-001)", async () => {
    // Source: constraint C-02. The client Settle holds has one operation, and
    // it reads. There is nothing on it that could start a refund or a transfer.
    expect(Object.keys(provider)).toEqual(["fetchReport"]);
  });

  it("a stopped payout does not disturb one that was stored earlier (REQ-ING-002)", async () => {
    const good = [charge("txn-1", 10000, 290)];
    fake.willSend("PO-7", [{ transactions: good, hasMore: false }]);
    fake.willSend("PO-8", [{ transactions: [charge("txn-2", 4000, 116)], hasMore: true }]);

    await ingestPayout("PO-7");
    await expect(ingestPayout("PO-8")).rejects.toThrow("PO-8");

    expect(db.storedPayoutIds()).toEqual(["PO-7"]);
    expect(db.transactionsFor("PO-7")).toEqual(good);
  });
});
