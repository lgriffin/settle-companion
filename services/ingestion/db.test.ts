// services/ingestion/db.test.ts
// Tests for the store's one write. Source: REQ-ING-002 ("store a payout's
// transactions only as a complete report") and Chapter 8, Section 8.3: from
// the April 2026 rebuild the write accepts only a CompleteReport.
import { beforeEach, describe, expect, it } from "vitest";
import { charge } from "../matching/testing/builders";
import { db } from "./db";
import { CompleteReport } from "./provider/complete-report";

beforeEach(() => {
  db.clear();
});

describe("the store", () => {
  it("stores a complete report and hands the same report back (REQ-ING-002, REQ-ING-006)", async () => {
    const lines = [charge("txn-1", 10000, 290), charge("txn-2", 4000, 116)];
    const report = CompleteReport.fromPages([
      { transactions: [lines[0]], hasMore: true, cursor: "page-2" },
      { transactions: [lines[1]], hasMore: false },
    ]);

    await db.storeReport("PO-1", report);

    // Both lines, in the provider's order (C-01).
    expect(db.transactionsFor("PO-1")).toEqual(lines);
    expect(db.completeReportFor("PO-1")).toBe(report);
    expect(db.storedPayoutIds()).toEqual(["PO-1"]);
  });

  it("has no write that accepts a bare list of transactions (REQ-ING-002)", () => {
    const lines = [charge("txn-1", 10000, 290)];
    // The compiler enforces this, and `npm run typecheck` checks the line
    // below: if the store ever accepted a plain array again, the directive
    // would be unused and the type check would fail.
    // @ts-expect-error a list of transactions is not a CompleteReport
    const refused = () => db.storeReport("PO-2", lines);
    expect(refused).toBeTypeOf("function"); // never called: there is nothing to run
    // And the first slice's write is gone by name as well.
    expect("insertTransactions" in db).toBe(false);
  });

  it("knows nothing about a payout that was never stored (REQ-ING-002)", () => {
    expect(db.transactionsFor("PO-3")).toBeUndefined();
    expect(db.completeReportFor("PO-3")).toBeUndefined();
  });
});
