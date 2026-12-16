// services/matching/allocate.ts
import { Money } from "@settle/money";
import { Invoice, Allocation } from "./types";
import { UnbalancedError } from "./errors";

// Splits the provider's fee across invoices in proportion to their totals.
// Rounding rule REQ-MAT-005 (Elena, 2026-04-30): the largest invoice takes the remainder.
export function allocateFee(fee: Money, invoices: Invoice[]): Allocation[] {
  let totalMinor = 0;
  let largest = invoices[0];
  for (const invoice of invoices) {
    totalMinor += invoice.total.amountMinor;
    if (invoice.total.amountMinor > largest.total.amountMinor) {
      largest = invoice;
    }
  }
  if (totalMinor <= 0) throw new UnbalancedError("no invoice total to split");
  const shares: Allocation[] = [];
  let allocatedMinor = 0;
  for (const invoice of invoices) {
    // Round down, so the shares can never add up to more than the fee.
    const exact = (fee.amountMinor * invoice.total.amountMinor) / totalMinor;
    const amount = { amountMinor: Math.floor(exact), currency: fee.currency };
    allocatedMinor += amount.amountMinor;
    shares.push({ invoiceId: invoice.id, amount: amount });
  }
  // The cents lost to rounding go to one named place, not nowhere.
  for (const share of shares) {
    if (share.invoiceId === largest.id) {
      share.amount.amountMinor += fee.amountMinor - allocatedMinor;
    }
  }
  return shares;
}

// ---------------------------------------------------------------------------
// Everything above this line is Listing 6.3, unchanged. The book says that
// `allocate` "sits in the same file as allocateFee" and "calls it after doing
// the matching itself", but does not show it. What follows is this
// repository's minimal version of that function. It follows two rules the
// chapters state: a transaction finds its invoice by reference and never by
// amount (Chapter 6, Section 6.5; REQ-MAT-008), and the matched invoices are
// sorted by id before allocateFee is called, so that of two equally large
// invoices the one with the lowest id takes the remainder (Chapter 8,
// Section 8.4; constraint C-08).
// ---------------------------------------------------------------------------
import type { MatchResult, Payout, Transaction } from "./types";
import { CurrencyMismatchError } from "./errors";

// A charge adds to what an invoice has received; a refund or chargeback takes away.
function sign(transaction: Transaction): number {
  return transaction.kind === "charge" ? 1 : -1;
}

// One open invoice and the payout lines that name it.
interface Group {
  invoice: Invoice;
  lines: Transaction[];
  grossMinor: number; // charges minus refunds and chargebacks, before fees
}

// Matches a payout's transactions to open invoices by invoice reference, then
// splits the provider's fee across the matched invoices with allocateFee.
// Whatever cannot be matched safely is returned in `unmatched` for a person.
export function allocate(payout: Payout, invoices: Invoice[]): MatchResult {
  const currency = payout.amount.currency;
  for (const transaction of payout.transactions) {
    if (transaction.gross.currency !== currency || transaction.fee.currency !== currency) {
      throw new CurrencyMismatchError(`transaction ${transaction.id} is not in ${currency}`);
    }
  }

  // Step 1: group the lines by the one open invoice each names.
  const open = invoices.filter((invoice) => invoice.status === "open");
  const groups: Group[] = [];
  for (const transaction of payout.transactions) {
    const named = open.filter((invoice) => invoice.id === transaction.invoiceRef);
    // No reference, an unknown reference, or a reference that fits two
    // invoices: a person decides, not the engine.
    if (named.length !== 1) continue;
    const invoice = named[0];
    if (invoice.total.currency !== currency) {
      throw new CurrencyMismatchError(`invoice ${invoice.id} is not in ${currency}`);
    }
    let group = groups.find((candidate) => candidate.invoice === invoice);
    if (group === undefined) {
      group = { invoice, lines: [], grossMinor: 0 };
      groups.push(group);
    }
    group.lines.push(transaction);
    group.grossMinor += sign(transaction) * transaction.gross.amountMinor;
  }

  // Step 2: keep a group only if its lines leave something to allocate and do
  // not exceed the invoice. A refund whose sale is in another payout, or an
  // overpayment, is shown to a person instead. Sorting by invoice id means the
  // result never depends on the order of the caller's list (REQ-MAT-003), and
  // that allocateFee, which keeps the first of equally large invoices, gives
  // the remainder to the lowest invoice id (constraint C-08).
  const covered = groups
    .filter((group) => group.grossMinor > 0 && group.grossMinor <= group.invoice.total.amountMinor)
    .sort((a, b) => (a.invoice.id < b.invoice.id ? -1 : 1));
  const matchedLines = new Set<Transaction>();
  let feeMinor = 0;
  for (const group of covered) {
    for (const line of group.lines) {
      matchedLines.add(line);
      feeMinor += sign(line) * line.fee.amountMinor;
    }
  }

  // Step 3: split the fee on the matched lines across the matched invoices.
  // Each allocation is what the invoice's lines brought in, less its fee share.
  const allocations: Allocation[] = [];
  if (covered.length > 0) {
    const fee = { amountMinor: feeMinor, currency };
    const shares = allocateFee(fee, covered.map((group) => group.invoice));
    for (let i = 0; i < covered.length; i++) {
      const amountMinor = covered[i].grossMinor - shares[i].amount.amountMinor;
      allocations.push({ invoiceId: covered[i].invoice.id, amount: { amountMinor, currency } });
    }
  }

  // Step 4: if the split left any invoice below zero or above its total, the
  // engine does not guess. Nothing is allocated and every line is shown.
  const outOfRange = allocations.some(
    (allocation, i) =>
      allocation.amount.amountMinor < 0 ||
      allocation.amount.amountMinor > covered[i].invoice.total.amountMinor,
  );
  if (outOfRange) {
    return {
      payoutId: payout.id,
      allocations: [],
      unmatched: [...payout.transactions],
      status: "needs_review",
    };
  }

  // Lines that matched nothing stay in the payout's own order.
  const unmatched = payout.transactions.filter((line) => !matchedLines.has(line));
  return {
    payoutId: payout.id,
    allocations,
    unmatched,
    status: unmatched.length === 0 ? "matched" : "needs_review",
  };
}
