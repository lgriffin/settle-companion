// history/first-slice/handler.requirement.test.ts
//
// Two tests derived from the requirements, not from the code. The first slice
// FAILS both. That is the demonstration: `npm run first-slice` shows eleven
// green code-derived tests beside these two red ones.
//
// The expected values come from requirements/ingestion.md, whose source is
// Appendix C of the provider's integration guide. The stand-in provider is the
// honest one (services/ingestion/provider/fake.ts), which replays whatever
// pages a test scripts, including a short page that says more is coming.
//
// These tests are not part of `npm test`. The same two requirements are
// verified against the live handler in services/ingestion/handler.test.ts.
import { beforeEach, describe, expect, it } from "vitest";
import { FakeProvider } from "../../services/ingestion/provider/fake";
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

describe("ingestPayout (first slice, tests derived from the requirements)", () => {
  it("REQ-ING-003: stops and stores nothing when a page promises more but carries no cursor", async () => {
    // The partial response of Monday, February 9, 2026.
    fake.willSend("PO-1", [{ transactions: [charge("txn-1", 10000, 290)], hasMore: true }]);

    await expect(ingestPayout("PO-1")).rejects.toThrow("PO-1");
    expect(db.transactionsFor("PO-1")).toBeUndefined();
  });

  it("REQ-ING-001: fetches every page until the provider says no more remain", async () => {
    fake.willSend("PO-2", [
      { transactions: [charge("txn-1", 10000, 290), charge("txn-2", 4000, 116)], hasMore: true, cursor: "page-2" },
      { transactions: [charge("txn-3", 2500, 73)], hasMore: false },
    ]);

    // Two lines on the first page and one on the second: three in all.
    expect(await ingestPayout("PO-2")).toBe(3);
    expect(db.transactionsFor("PO-2")?.length).toBe(3);
  });
});
