// features/steps/ingestion.steps.ts
// Step definitions for features/ingestion.feature. They drive the real
// handler (services/ingestion/handler.ts) through the fake provider.
import assert from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { db } from "../../services/ingestion/db";
import { ingestPayout } from "../../services/ingestion/handler";
import { provider } from "../../services/ingestion/provider/client";
import type { ProviderPage } from "../../services/ingestion/provider/types";
import { charge } from "../../services/matching/testing/builders";
import type { Transaction } from "../../services/matching/types";
import type { SettleWorld } from "../support/world";

// `count` charges of 10.00 with a 0.29 fee, numbered from `firstNumber`.
function charges(count: number, firstNumber: number): Transaction[] {
  const lines: Transaction[] = [];
  for (let i = 0; i < count; i++) lines.push(charge(`txn-${firstNumber + i}`, 1000, 29));
  return lines;
}

Given(
  "the provider will send the report for payout {string} in pages of {int}, {int} and {int} transactions",
  function (this: SettleWorld, payoutId: string, first: number, second: number, third: number) {
    this.provider.willSend(payoutId, [
      { transactions: charges(first, 1), hasMore: true, cursor: "page-2" },
      { transactions: charges(second, first + 1), hasMore: true, cursor: "page-3" },
      { transactions: charges(third, first + second + 1), hasMore: false },
    ]);
  },
);

Given(
  "the provider will send payout {string} as one page of {int} transactions that says more are coming and gives no cursor",
  function (this: SettleWorld, payoutId: string, count: number) {
    this.provider.willSend(payoutId, [{ transactions: charges(count, 1), hasMore: true }]);
  },
);

Given(
  "the provider will send payout {string} as a good first page of {int} transactions, then a page of {int} transaction that says more are coming and gives no cursor",
  function (this: SettleWorld, payoutId: string, first: number, second: number) {
    this.provider.willSend(payoutId, [
      { transactions: charges(first, 1), hasMore: true, cursor: "page-2" },
      { transactions: charges(second, first + 1), hasMore: true },
    ]);
  },
);

Given(
  "the provider will keep sending pages for payout {string} that always say more are coming",
  function (this: SettleWorld, payoutId: string) {
    // Far more pages than Settle should ever ask for.
    const pages: ProviderPage[] = [];
    for (let n = 1; n <= 200; n++) {
      pages.push({ transactions: charges(1, n), hasMore: true, cursor: `page-${n + 1}` });
    }
    this.provider.willSend(payoutId, pages);
  },
);

When("Settle ingests payout {string}", async function (this: SettleWorld, payoutId: string) {
  try {
    await ingestPayout(payoutId);
  } catch (error) {
    this.ingestionError = error as Error;
  }
});

Then(
  "{int} transactions are stored for payout {string}",
  function (this: SettleWorld, count: number, payoutId: string) {
    assert.equal(this.ingestionError, undefined);
    assert.equal(db.transactionsFor(payoutId)?.length, count);
  },
);

Then("the provider was asked for {int} page(s)", function (this: SettleWorld, count: number) {
  assert.equal(this.provider.calls.length, count);
});

Then(
  "ingestion stops with an error that names payout {string}",
  function (this: SettleWorld, payoutId: string) {
    assert.notEqual(this.ingestionError, undefined, "expected ingestion to stop with an error");
    assert.ok(this.ingestionError?.message.includes(payoutId), `"${this.ingestionError?.message}" does not name ${payoutId}`);
  },
);

Then("nothing is stored for payout {string}", function (this: SettleWorld, payoutId: string) {
  assert.equal(db.transactionsFor(payoutId), undefined);
  assert.deepEqual(db.storedPayoutIds(), []);
});

Then(
  "the only thing Settle asked the provider for was the report for payout {string}",
  function (this: SettleWorld, payoutId: string) {
    // The fake records every call it receives, whatever the call is.
    assert.ok(this.provider.calls.length > 0);
    for (const call of this.provider.calls) assert.equal(call.payoutId, payoutId);
    // And the client Settle holds has no other operation it could call.
    assert.deepEqual(Object.keys(provider), ["fetchReport"]);
  },
);
