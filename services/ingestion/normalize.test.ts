// Unit tests for normalizePayout, the boundary where provider data becomes a
// Payout the matching engine can trust (Chapter 8, Section 8.3).
import { describe, expect, it } from "vitest";
import { charge } from "../matching/testing/builders";
import type { Transaction } from "../matching/types";
import { InvalidPayoutError, normalizePayout } from "./normalize";
import { CompleteReport } from "./provider/complete-report";

function reportOf(lines: Transaction[]): CompleteReport {
  return CompleteReport.fromPages([{ transactions: lines, hasMore: false }]);
}

describe("normalizePayout", () => {
  it("builds a payout from the provider's announcement and a complete report (REQ-ING-006)", () => {
    const lines = [charge("txn-1", 10000, 290, "INV-1"), charge("txn-2", 4000, 116)];

    const payout = normalizePayout({ id: "PO-1", amountMinor: 13594, currency: "USD" }, reportOf(lines));

    expect(payout).toEqual({
      id: "PO-1",
      amount: { amountMinor: 13594, currency: "USD" },
      transactions: lines,
    });
  });

  it("refuses a payout with no currency and names it (REQ-ING-007)", () => {
    const refuse = () => normalizePayout({ id: "PO-2", amountMinor: 9710 }, reportOf([]));

    expect(refuse).toThrow(InvalidPayoutError);
    expect(refuse).toThrow("PO-2");
  });

  it("refuses a payout whose amount is not whole minor units (REQ-ING-007)", () => {
    const refuse = () => normalizePayout({ id: "PO-3", amountMinor: 97.1, currency: "USD" }, reportOf([]));

    expect(refuse).toThrow(InvalidPayoutError);
  });

  it("refuses a line with a missing currency instead of filling it in from the payout (REQ-ING-007)", () => {
    // Source: Chapter 9's opening. For three weeks normalizePayout "has been
    // filling in a missing currency from the payout instead of refusing the line".
    const broken = charge("txn-9", 10000, 290);
    // What the provider's JSON can hold and the type says it cannot.
    (broken.gross as { currency?: string }).currency = undefined;

    const refuse = () => normalizePayout({ id: "PO-4", amountMinor: 9710, currency: "USD" }, reportOf([broken]));

    expect(refuse).toThrow(InvalidPayoutError);
    expect(refuse).toThrow("PO-4");
    expect(refuse).toThrow("txn-9");
  });

  it("refuses a line that has no fee amount at all, and says which amount is missing (REQ-ING-007)", () => {
    const broken = charge("txn-7", 10000, 290);
    delete (broken as { fee?: unknown }).fee;

    const refuse = () => normalizePayout({ id: "PO-5", amountMinor: 9710, currency: "USD" }, reportOf([broken]));

    expect(refuse).toThrow(InvalidPayoutError);
    expect(refuse).toThrow("transaction txn-7, fee");
  });
});
