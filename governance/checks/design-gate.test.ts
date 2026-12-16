// Tests for Listing 5.3, run against the real governance/design-constraints.yaml
// (Listing 5.2). The proposals are the ones Chapter 5 and ADR-0001 describe.
import { describe, expect, it } from "vitest";
import { evaluateProposal } from "./design-gate";
import { loadCatalog } from "./load-policy";

const catalog = loadCatalog();

describe("evaluateProposal", () => {
  it("blocks the first proposal with three findings: a broker, a service mesh and six services", () => {
    const proposal = {
      serviceCount: 6,
      infrastructure: ["postgresql", "kubernetes", "kafka", "service_mesh"],
      patterns: ["cqrs", "saga_orchestration"],
      asyncHandoffs: 5,
    };

    // Hard findings only. The soft ones are not reached: a block ends the check.
    expect(evaluateProposal(proposal, catalog)).toEqual({
      status: "BLOCKED",
      findings: [
        "unapproved infrastructure: kafka",
        "unapproved infrastructure: service_mesh",
        "6 services; limit is 3",
      ],
    });
  });

  it("asks for a written justification when a soft constraint is broken", () => {
    // The design the team chose: ingestion hands payouts to matching through a table.
    const proposal = {
      serviceCount: 3,
      infrastructure: ["postgresql", "kubernetes"],
      patterns: [],
      asyncHandoffs: 1,
    };

    expect(evaluateProposal(proposal, catalog)).toEqual({
      status: "NEEDS_JUSTIFICATION",
      findings: ["asynchronous handoffs: 1"],
    });
  });

  it("asks for a justification for a pattern nobody on the team has run in production", () => {
    const proposal = {
      serviceCount: 3,
      infrastructure: ["postgresql"],
      patterns: ["event_sourcing"],
      asyncHandoffs: 0,
    };

    expect(evaluateProposal(proposal, catalog)).toEqual({
      status: "NEEDS_JUSTIFICATION",
      findings: ["unfamiliar pattern: event_sourcing"],
    });
  });

  it("passes a proposal inside every constraint", () => {
    const proposal = { serviceCount: 3, infrastructure: ["postgresql", "kubernetes"], patterns: [], asyncHandoffs: 0 };

    expect(evaluateProposal(proposal, catalog)).toEqual({ status: "PASS", findings: [] });
  });
});
