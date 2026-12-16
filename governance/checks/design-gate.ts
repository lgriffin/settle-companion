// governance/checks/design-gate.ts
export interface Proposal {
  serviceCount: number;
  infrastructure: string[]; // everything that has to be kept running
  patterns: string[]; // named design patterns the proposal relies on
  asyncHandoffs: number; // handoffs where the sender does not wait
}
export interface Catalog {
  hard: { maxDeployableServices: number; approvedInfrastructure: string[] };
  soft: { unfamiliarPatterns: string[]; preferSynchronousHandoffs: boolean };
}
export interface GateResult {
  status: "BLOCKED" | "NEEDS_JUSTIFICATION" | "PASS";
  findings: string[];
}

export function evaluateProposal(proposal: Proposal, catalog: Catalog): GateResult {
  const blocked = proposal.infrastructure
    .filter((item) => !catalog.hard.approvedInfrastructure.includes(item))
    .map((item) => `unapproved infrastructure: ${item}`);
  if (proposal.serviceCount > catalog.hard.maxDeployableServices) {
    blocked.push(`${proposal.serviceCount} services; limit is ${catalog.hard.maxDeployableServices}`);
  }
  // A hard finding ends the check. No justification can buy it back here.
  if (blocked.length > 0) return { status: "BLOCKED", findings: blocked };
  const toJustify = proposal.patterns
    .filter((name) => catalog.soft.unfamiliarPatterns.includes(name))
    .map((name) => `unfamiliar pattern: ${name}`);
  if (catalog.soft.preferSynchronousHandoffs && proposal.asyncHandoffs > 0) {
    toJustify.push(`asynchronous handoffs: ${proposal.asyncHandoffs}`);
  }
  // A soft finding does not block. It goes to the design review in writing.
  if (toJustify.length > 0) return { status: "NEEDS_JUSTIFICATION", findings: toJustify };
  return { status: "PASS", findings: [] };
}
