// services/matching/testing/builders.ts
// Short ways to write test data. They only build values; they compute nothing
// a test could mistake for an expected result.
import type { Money } from "@settle/money";
import type { Invoice, Transaction } from "../types";

export function amount(amountMinor: number, currency = "USD"): Money {
  return { amountMinor, currency };
}

function line(
  kind: Transaction["kind"],
  id: string,
  grossMinor: number,
  feeMinor: number,
  invoiceRef: string | undefined,
  currency: string,
): Transaction {
  const transaction: Transaction = {
    id,
    kind,
    gross: amount(grossMinor, currency),
    fee: amount(feeMinor, currency),
  };
  if (invoiceRef !== undefined) transaction.invoiceRef = invoiceRef;
  return transaction;
}

// A card charge: gross paid, the provider's fee on it, and the invoice it names.
export function charge(id: string, grossMinor: number, feeMinor: number, invoiceRef?: string, currency = "USD"): Transaction {
  return line("charge", id, grossMinor, feeMinor, invoiceRef, currency);
}

// A refund: gross returned to the payer, and the fee the provider gives back.
export function refund(id: string, grossMinor: number, feeMinor: number, invoiceRef?: string, currency = "USD"): Transaction {
  return line("refund", id, grossMinor, feeMinor, invoiceRef, currency);
}

export function chargeback(id: string, grossMinor: number, feeMinor: number, invoiceRef?: string, currency = "USD"): Transaction {
  return line("chargeback", id, grossMinor, feeMinor, invoiceRef, currency);
}

export function openInvoice(id: string, totalMinor: number, currency = "USD"): Invoice {
  return { id, total: amount(totalMinor, currency), status: "open" };
}
