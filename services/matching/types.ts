// services/matching/types.ts
// The domain types every service agrees on. Amounts are always Money.
import type { Money } from "@settle/money";

// One line of the provider's payout report.
export interface Transaction {
  id: string;
  kind: "charge" | "refund" | "chargeback";
  gross: Money; // what was paid, refunded or charged back, before fees
  fee: Money; // the provider's fee on this line (for a refund: the fee it returns)
  invoiceRef?: string; // the invoice this line belongs to, when the provider knows
}

// What the provider paid the business. The amount is net: fees, refunds and
// chargebacks are already taken out (constraint C-05).
export interface Payout {
  id: string;
  amount: Money;
  transactions: Transaction[];
}

export interface Invoice {
  id: string;
  total: Money;
  status: "open" | "matched" | "needs_review";
}

// The part of a payout that one invoice accounts for.
export interface Allocation {
  invoiceId: string;
  amount: Money;
}

// A proposal. Nothing in a customer's books changes until a person approves it.
export interface MatchResult {
  payoutId: string;
  allocations: Allocation[];
  unmatched: Transaction[]; // shown to a person, never dropped
  status: "matched" | "needs_review";
}
