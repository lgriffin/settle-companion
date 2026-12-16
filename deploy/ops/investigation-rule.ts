// deploy/ops/investigation-rule.ts
export interface ClosedIncident {
  id: string;
  closedBy: "agent" | "human";
  customerImpact: boolean;        // Elena's definition: a match delayed into business hours
  sameSymptomLast30Days: number;
  deployedInLast24Hours: boolean;
  agentOverridden: boolean;
}

// An empty list means no investigation is required.
export function reasonsToInvestigate(incident: ClosedIncident): string[] {
  const reasons: string[] = [];
  if (incident.closedBy === "human") {
    reasons.push("a person was paged"); // unchanged since February
  }
  if (incident.customerImpact) {
    reasons.push("customers were affected");
  }
  if (incident.sameSymptomLast30Days >= 1) {
    reasons.push("this symptom has been seen before");
  }
  if (incident.deployedInLast24Hours) {
    reasons.push("the service changed in the last 24 hours");
  }
  if (incident.agentOverridden) {
    reasons.push("the on-call engineer overrode the agent");
  }
  return reasons;
}
