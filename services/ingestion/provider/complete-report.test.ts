// Unit tests for Listing 8.2. Chapter 8: "fromPages is the single place worth
// testing hard", against Appendix C of the provider's integration guide.
import { describe, expect, it } from "vitest";
import { charge } from "../../matching/testing/builders";
import { CompleteReport, PartialReportError } from "./complete-report";

describe("CompleteReport.fromPages", () => {
  it("accepts a single page that says no more are coming (REQ-ING-005)", () => {
    const lines = [charge("txn-1", 10000, 290)];

    const report = CompleteReport.fromPages([{ transactions: lines, hasMore: false }]);

    expect(report.transactions()).toEqual(lines);
  });

  it("keeps every transaction of every page, in the order the provider sent them (REQ-ING-006)", () => {
    // Source: constraint C-01, "No transaction is ever discarded."
    const report = CompleteReport.fromPages([
      { transactions: [charge("txn-1", 10000, 290), charge("txn-2", 4000, 116)], hasMore: true, cursor: "page-2" },
      { transactions: [charge("txn-3", 2500, 73)], hasMore: true, cursor: "page-3" },
      { transactions: [charge("txn-4", 1990, 58)], hasMore: false },
    ]);

    expect(report.transactions().map((line) => line.id)).toEqual(["txn-1", "txn-2", "txn-3", "txn-4"]);
  });

  it("refuses a set of pages whose last page says more are coming (REQ-ING-005)", () => {
    // The partial response: a short page marked hasMore: true.
    const pages = [{ transactions: [charge("txn-1", 10000, 290)], hasMore: true }];

    expect(() => CompleteReport.fromPages(pages)).toThrow(PartialReportError);
  });

  it("refuses no pages at all (REQ-ING-005)", () => {
    expect(() => CompleteReport.fromPages([])).toThrow(PartialReportError);
  });

  it("accepts a complete report that happens to have no transactions (REQ-ING-005)", () => {
    const report = CompleteReport.fromPages([{ transactions: [], hasMore: false }]);

    expect(report.transactions()).toEqual([]);
  });
});
