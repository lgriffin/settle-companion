// history/first-slice/handler.test.ts
//
// Eleven unit tests in the spirit of the ones the agent generated with the
// first slice on Tuesday, February 3, 2026 (Chapter 1; taken apart by Priya
// in Chapter 8). They were derived from the code in handler.ts, and all
// eleven pass.
//
// Read them the way Priya does, asking of each: where did the expected value
// come from? Every time, the answer is "from the code". The stand-in provider
// below returns one tidy, complete page, because that is what handler.ts
// expects a provider to do. No test sends a partial response.
//
// Do not copy this file as a model. It is kept as the exhibit.
import { beforeEach, describe, expect, it } from "vitest";
import type { Transaction } from "../../services/matching/types";
import { db } from "./db";
import { ingestPayout } from "./handler";
import { useProvider } from "./provider/client";

function charge(id: string, grossMinor: number): Transaction {
  return {
    id,
    kind: "charge",
    gross: { amountMinor: grossMinor, currency: "USD" },
    fee: { amountMinor: 0, currency: "USD" },
  };
}

// A tidy fixture of the session's own invention: five transactions, one page.
const fiveTransactions = [
  charge("txn-1", 1000),
  charge("txn-2", 2000),
  charge("txn-3", 3000),
  charge("txn-4", 4000),
  charge("txn-5", 5000),
];

// A fake that agrees with the code: every report is one complete page.
let requests: string[] = [];
function tidyProviderSending(transactions: Transaction[]): void {
  requests = [];
  useProvider({
    async fetchReport(payoutId: string) {
      requests.push(payoutId);
      return { transactions, hasMore: false };
    },
  });
}

beforeEach(() => {
  db.clear();
  tidyProviderSending(fiveTransactions);
});

describe("ingestPayout (first slice, tests generated from the code)", () => {
  it("returns the number of transactions in the page", async () => {
    expect(await ingestPayout("PO-1")).toBe(5);
  });

  it("stores five transactions as five rows", async () => {
    await ingestPayout("PO-1");
    expect(db.transactionsFor("PO-1")?.length).toBe(5);
  });

  it("stores the transactions under the payout id", async () => {
    await ingestPayout("PO-1");
    expect(db.storedPayoutIds()).toEqual(["PO-1"]);
  });

  it("calls the provider with the payout id", async () => {
    await ingestPayout("PO-1");
    expect(requests).toEqual(["PO-1"]);
  });

  it("calls the provider exactly once", async () => {
    await ingestPayout("PO-1");
    expect(requests.length).toBe(1);
  });

  it("stores the transactions it received", async () => {
    await ingestPayout("PO-1");
    expect(db.transactionsFor("PO-1")).toEqual(fiveTransactions);
  });

  it("keeps the transactions in order", async () => {
    await ingestPayout("PO-1");
    expect(db.transactionsFor("PO-1")?.map((t) => t.id)).toEqual(["txn-1", "txn-2", "txn-3", "txn-4", "txn-5"]);
  });

  it("keeps each transaction's amount", async () => {
    await ingestPayout("PO-1");
    expect(db.transactionsFor("PO-1")?.[2].gross.amountMinor).toBe(3000);
  });

  it("handles a report with one transaction", async () => {
    tidyProviderSending([charge("txn-1", 1000)]);
    expect(await ingestPayout("PO-2")).toBe(1);
  });

  it("handles an empty report", async () => {
    tidyProviderSending([]);
    expect(await ingestPayout("PO-3")).toBe(0);
  });

  it("stores two payouts separately", async () => {
    await ingestPayout("PO-1");
    await ingestPayout("PO-4");
    expect(db.storedPayoutIds()).toEqual(["PO-1", "PO-4"]);
  });
});
