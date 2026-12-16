// features/support/world.ts
// What one scenario remembers between its steps. Cucumber makes a fresh
// SettleWorld for every scenario.
import { Before, setWorldConstructor, World } from "@cucumber/cucumber";
import { db } from "../../services/ingestion/db";
import { useProvider } from "../../services/ingestion/provider/client";
import { FakeProvider } from "../../services/ingestion/provider/fake";
import type { ReviewedMatch } from "../../services/matching/review";
import type { Invoice, Payout } from "../../services/matching/types";

export class SettleWorld extends World {
  // Ingestion
  provider = new FakeProvider();
  ingestionError: Error | undefined = undefined;

  // Matching
  invoices: Invoice[] = [];
  payout: Payout | undefined = undefined;
  reviewed: ReviewedMatch | undefined = undefined;
  reviewedReversed: ReviewedMatch | undefined = undefined;

  // Approval
  books: Invoice[] | undefined = undefined; // the invoices after an approval
  approvalError: Error | undefined = undefined;
}

setWorldConstructor(SettleWorld);

// Every scenario starts with an empty store and its own fake provider.
Before(function (this: SettleWorld) {
  db.clear();
  useProvider(this.provider);
});

// "2,500.00" -> 250000. Feature files state amounts the way a bookkeeper
// writes them; the code works in whole cents.
export function cents(text: string): number {
  const match = /^(-?)([\d,]+)\.(\d\d)$/.exec(text.trim());
  if (match === null) throw new Error(`not an amount with two decimal places: "${text}"`);
  const whole = Number(match[2].replaceAll(",", ""));
  const value = whole * 100 + Number(match[3]);
  return match[1] === "-" ? -value : value;
}
