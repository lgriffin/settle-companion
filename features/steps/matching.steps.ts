// features/steps/matching.steps.ts
// Step definitions for features/matching.feature and features/read-only.feature.
// They drive the real matching engine through matchForReview, the caller that
// marks a payout needs_review when the engine refuses it.
import assert from "node:assert/strict";
import { DataTable, Given, Then, When } from "@cucumber/cucumber";
import { applyApprovedMatch } from "../../services/matching/approval";
import { matchForReview } from "../../services/matching/review";
import type { Invoice, Transaction } from "../../services/matching/types";
import { cents } from "../support/world";
import type { SettleWorld } from "../support/world";

// The team's humans. An agent's name is never in this list.
const PEOPLE = ["elena", "james", "sarah", "marcus", "priya"];

function invoicesFrom(table: DataTable, currency: string): Invoice[] {
  return table.hashes().map((row) => ({
    id: row.invoice,
    total: { amountMinor: cents(row.total), currency },
    status: "open",
  }));
}

Given("these open invoices:", function (this: SettleWorld, table: DataTable) {
  this.invoices = invoicesFrom(table, "USD");
});

Given("these open invoices in {word}:", function (this: SettleWorld, currency: string, table: DataTable) {
  this.invoices = invoicesFrom(table, currency);
});

Given(
  "the provider paid out {word} {word} as payout {string} for:",
  function (this: SettleWorld, amount: string, currency: string, payoutId: string, table: DataTable) {
    const transactions: Transaction[] = table.hashes().map((row, index) => {
      const transaction: Transaction = {
        id: `txn-${index + 1}`,
        kind: row.kind as Transaction["kind"],
        gross: { amountMinor: cents(row.gross), currency },
        fee: { amountMinor: cents(row.fee), currency },
      };
      if (row.invoice !== "") transaction.invoiceRef = row.invoice;
      return transaction;
    });
    this.payout = { id: payoutId, amount: { amountMinor: cents(amount), currency }, transactions };
  },
);

When("the bookkeeper matches the payout", function (this: SettleWorld) {
  assert.ok(this.payout, "no payout was given");
  this.reviewed = matchForReview(this.payout, this.invoices);
});

When("the bookkeeper matches the payout again with the invoice list reversed", function (this: SettleWorld) {
  assert.ok(this.payout, "no payout was given");
  this.reviewedReversed = matchForReview(this.payout, [...this.invoices].reverse());
});

Then("the payout is matched in full", function (this: SettleWorld) {
  assert.equal(this.reviewed?.result.status, "matched");
});

Then("the payout needs review", function (this: SettleWorld) {
  assert.equal(this.reviewed?.result.status, "needs_review");
});

Then("the payout is allocated like this:", function (this: SettleWorld, table: DataTable) {
  const expected = table.hashes().map((row) => ({ invoice: row.invoice, cents: cents(row.amount) }));
  const actual = this.reviewed?.result.allocations.map((allocation) => ({
    invoice: allocation.invoiceId,
    cents: allocation.amount.amountMinor,
  }));
  assert.deepEqual(actual, expected);
});

Then("nothing is allocated", function (this: SettleWorld) {
  assert.deepEqual(this.reviewed?.result.allocations, []);
});

Then("nothing is left for the bookkeeper to review", function (this: SettleWorld) {
  assert.deepEqual(this.reviewed?.result.unmatched, []);
});

Then(
  "{int} transaction(s) worth {word} is/are left for the bookkeeper to review",
  function (this: SettleWorld, count: number, worth: string) {
    const unmatched = this.reviewed?.result.unmatched ?? [];
    assert.equal(unmatched.length, count);
    // What the unmatched lines added to the payout: a charge adds its gross
    // less its fee, and a refund or chargeback takes that back out.
    let netMinor = 0;
    for (const line of unmatched) {
      const net = line.gross.amountMinor - line.fee.amountMinor;
      netMinor += line.kind === "charge" ? net : -net;
    }
    assert.equal(netMinor, cents(worth));
  },
);

Then("both answers are the same", function (this: SettleWorld) {
  assert.ok(this.reviewed && this.reviewedReversed);
  assert.deepEqual(this.reviewedReversed.result, this.reviewed.result);
});

// ----- the read-only rule -----

Then("every invoice is still open", function (this: SettleWorld) {
  for (const invoice of this.invoices) assert.equal(invoice.status, "open");
  assert.equal(this.books, undefined, "the books were changed");
});

When("{string} approves the match", function (this: SettleWorld, person: string) {
  assert.ok(this.reviewed, "no match to approve");
  this.books = applyApprovedMatch(this.reviewed.result, this.invoices, person, PEOPLE);
});

When("{string} tries to approve the match", function (this: SettleWorld, name: string) {
  assert.ok(this.reviewed, "no match to approve");
  try {
    this.books = applyApprovedMatch(this.reviewed.result, this.invoices, name, PEOPLE);
  } catch (error) {
    this.approvalError = error as Error;
  }
});

Then("the approval is refused", function (this: SettleWorld) {
  assert.notEqual(this.approvalError, undefined, "expected the approval to be refused");
});

Then("invoice {string} is marked {string}", function (this: SettleWorld, invoiceId: string, status: string) {
  const invoice = this.books?.find((candidate) => candidate.id === invoiceId);
  assert.equal(invoice?.status, status);
});
