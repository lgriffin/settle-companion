// Unit tests for the read-only rule on a customer's books (constraint C-03).
import { describe, expect, it } from "vitest";
import { applyApprovedMatch, ApprovalRequiredError } from "./approval";
import { amount, openInvoice } from "./testing/builders";
import type { MatchResult } from "./types";

const PEOPLE = ["elena", "james", "sarah", "marcus", "priya"];

const proposal: MatchResult = {
  payoutId: "PO-4001",
  allocations: [{ invoiceId: "INV-1", amount: amount(9710) }],
  unmatched: [],
  status: "matched",
};

describe("applyApprovedMatch", () => {
  it("changes no invoice while nobody has approved the match (REQ-RO-003)", () => {
    const invoices = [openInvoice("INV-1", 10000)];

    expect(() => applyApprovedMatch(proposal, invoices, undefined, PEOPLE)).toThrow(ApprovalRequiredError);
    expect(invoices[0].status).toBe("open");
  });

  it("does not accept an agent's name as an approval (REQ-RO-003)", () => {
    const invoices = [openInvoice("INV-1", 10000)];

    expect(() => applyApprovedMatch(proposal, invoices, "settle-coding-agent", PEOPLE)).toThrow(ApprovalRequiredError);
    expect(invoices[0].status).toBe("open");
  });

  it("marks the allocated invoices matched once a named person approves (REQ-RO-003)", () => {
    const invoices = [openInvoice("INV-1", 10000), openInvoice("INV-2", 5000)];

    const after = applyApprovedMatch(proposal, invoices, "marcus", PEOPLE);

    // INV-1 has an allocation; INV-2 does not and stays open.
    expect(after.map((invoice) => invoice.status)).toEqual(["matched", "open"]);
    // The list that was passed in is not the customer's books; it is untouched.
    expect(invoices.map((invoice) => invoice.status)).toEqual(["open", "open"]);
  });
});
