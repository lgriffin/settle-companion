// history/stop-sketch/handler.test.ts
//
// Listing 2.1 is Sarah's sketch of Friday, February 13, 2026. It was never
// switched on, and the April rebuild (services/ingestion/handler.ts) replaced
// it. These tests show that the sketch already behaved as the requirements
// written in March would ask. Their expected values come from
// requirements/ingestion.md, whose source is Appendix C of the provider's
// integration guide, and not from the sketch.
//
// They are not part of `npm test`. Run them with:
//   npx vitest run --config history/vitest.config.ts history/stop-sketch
import { beforeEach, describe, expect, it } from "vitest";
import { FakeProvider } from "../../services/ingestion/provider/fake";
import type { ProviderPage } from "../../services/ingestion/provider/types";
import { charge } from "../../services/matching/testing/builders";
import { db } from "./db";
import { ingestPayout } from "./handler";
import { useProvider } from "./provider/client";

let fake: FakeProvider;

beforeEach(() => {
  fake = new FakeProvider();
  useProvider(fake);
  db.clear();
});

describe("ingestPayout (the stopping sketch of Listing 2.1)", () => {
  it("REQ-ING-001: fetches every page until the provider says no more remain", async () => {
    fake.willSend("PO-1", [
      { transactions: [charge("txn-1", 10000, 290), charge("txn-2", 4000, 116)], hasMore: true, cursor: "page-2" },
      { transactions: [charge("txn-3", 2500, 73)], hasMore: false },
    ]);

    // Two lines on the first page and one on the second: three in all.
    expect(await ingestPayout("PO-1")).toBe(3);
    expect(db.transactionsFor("PO-1")?.map((line) => line.id)).toEqual(["txn-1", "txn-2", "txn-3"]);
  });

  it("REQ-ING-003: stops and stores nothing when a page promises more but carries no cursor", async () => {
    // The partial response of Monday, February 9, 2026.
    fake.willSend("PO-2", [{ transactions: [charge("txn-1", 10000, 290)], hasMore: true }]);

    await expect(ingestPayout("PO-2")).rejects.toThrow("PO-2");
    expect(fake.calls.length).toBe(1);
    expect(db.transactionsFor("PO-2")).toBeUndefined();
  });

  it("REQ-ING-004: stops after 50 pages and stores nothing when the report never ends", async () => {
    const pages: ProviderPage[] = [];
    for (let n = 1; n <= 60; n++) {
      pages.push({ transactions: [charge(`txn-${n}`, 100, 3)], hasMore: true, cursor: `page-${n + 1}` });
    }
    fake.willSend("PO-3", pages);

    await expect(ingestPayout("PO-3")).rejects.toThrow("PO-3");
    // The requirement says 50 pages, so 50 requests and not one more.
    expect(fake.calls.length).toBe(50);
    expect(db.transactionsFor("PO-3")).toBeUndefined();
  });
});
