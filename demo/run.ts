// demo/run.ts, run by `npm run demo`
// A walk through the minimum product, end to end, with an in-memory provider
// and an in-memory store. Nothing here touches a network or a database.
//
//   1. A payout report arrives in three pages and is ingested whole.
//   2. The payout is matched to its invoices (the worked example of Chapter 4).
//   3. A partial report with no cursor is stopped, and nothing is stored.
//   4. A payout with a line no invoice explains goes to a person.
import { formatMoney } from "@settle/money";
import { db } from "../services/ingestion/db";
import { ingestPayout } from "../services/ingestion/handler";
import { normalizePayout } from "../services/ingestion/normalize";
import type { RawPayout } from "../services/ingestion/normalize";
import { useProvider } from "../services/ingestion/provider/client";
import { FakeProvider } from "../services/ingestion/provider/fake";
import { applyApprovedMatch } from "../services/matching/approval";
import { matchForReview } from "../services/matching/review";
import { charge, openInvoice, refund } from "../services/matching/testing/builders";
import type { Invoice } from "../services/matching/types";

const provider = new FakeProvider();
useProvider(provider);

// Ingests one payout, then matches it against the open invoices and prints the proposal.
async function ingestAndMatch(announcement: RawPayout, invoices: Invoice[]) {
  const stored = await ingestPayout(announcement.id);
  console.log(`  ingested ${stored} transactions in ${provider.calls.filter((c) => c.payoutId === announcement.id).length} page(s)`);

  // The store holds the report as a CompleteReport, the only type its write
  // accepts, and hands it on to normalizePayout, which accepts nothing else.
  // normalizePayout builds the Payout that the matching engine receives.
  const report = db.completeReportFor(announcement.id);
  if (report === undefined) throw new Error(`nothing stored for ${announcement.id}`);
  const payout = normalizePayout(announcement, report);

  const reviewed = matchForReview(payout, invoices);
  console.log(`  payout ${payout.id}: ${formatMoney(payout.amount)}  ->  ${reviewed.result.status} (${reviewed.note})`);
  for (const allocation of reviewed.result.allocations) {
    console.log(`    ${allocation.invoiceId}  allocated ${formatMoney(allocation.amount)}`);
  }
  for (const line of reviewed.result.unmatched) {
    console.log(`    ${line.id}  UNMATCHED ${line.kind} of ${formatMoney(line.gross)}, shown to a person`);
  }
  return reviewed;
}

console.log("1 and 2. A payout report in three pages, ingested whole and matched");
console.log("  (Chapter 4: sales of 4,120.00, fees of 119.48, one refund of 85.00)");
const invoices = [openInvoice("INV-1001", 250000), openInvoice("INV-1002", 162000)];
provider.willSend("PO-2001", [
  { transactions: [charge("txn-1", 250000, 7250, "INV-1001")], hasMore: true, cursor: "page-2" },
  { transactions: [charge("txn-2", 162000, 4698, "INV-1002")], hasMore: true, cursor: "page-3" },
  { transactions: [refund("txn-3", 8500, 0, "INV-1002")], hasMore: false },
]);
const reviewed = await ingestAndMatch({ id: "PO-2001", amountMinor: 391552, currency: "USD" }, invoices);

console.log("");
console.log("  The match is a proposal. The invoices have not changed:");
console.log(`    ${invoices.map((invoice) => `${invoice.id} is ${invoice.status}`).join(", ")}`);
const books = applyApprovedMatch(reviewed.result, invoices, "marcus", ["elena", "james", "sarah", "marcus", "priya"]);
console.log("  After marcus approves it:");
console.log(`    ${books.map((invoice) => `${invoice.id} is ${invoice.status}`).join(", ")}`);

console.log("");
console.log("3. A partial report: a short page that says more is coming, with no cursor");
provider.willSend("PO-2002", [{ transactions: [charge("txn-1", 10000, 290, "INV-1003")], hasMore: true }]);
try {
  await ingestPayout("PO-2002");
  console.log("  NOT EXPECTED: the partial report was accepted");
  process.exitCode = 1;
} catch (error) {
  console.log(`  stopped: ${(error as Error).message}`);
}
const storedForPartial = db.transactionsFor("PO-2002");
console.log(`  stored for PO-2002: ${storedForPartial === undefined ? "nothing" : `${storedForPartial.length} transactions`}`);
console.log(`  payouts in the store: ${db.storedPayoutIds().join(", ")}`);

console.log("");
console.log("4. A payout with a sale that names no invoice");
provider.willSend("PO-2004", [
  { transactions: [charge("txn-1", 10000, 290, "INV-1004"), charge("txn-2", 4000, 116)], hasMore: false },
]);
await ingestAndMatch({ id: "PO-2004", amountMinor: 13594, currency: "USD" }, [openInvoice("INV-1004", 10000)]);
