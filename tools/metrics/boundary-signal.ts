// tools/metrics/boundary-signal.ts
// Runs before the Monday flow review, once per agent. It raises questions; people answer.

export interface AgentMeasures {
  agent: string;
  reworkRate: number;         // share of merged changes reverted or rewritten in 30 days
  escapeRate: number;         // defects found in production / all defects found
  previousEscapeRate: number; // its average over the previous three months
}

export interface BoundarySignal {
  agent: string;
  signal: "attention" | "steady";
  reasons: string[];
}

export function boundarySignal(m: AgentMeasures): BoundarySignal {
  const reasons: string[] = [];
  if (m.reworkRate > 0.20) {
    reasons.push("rework rate above 20%");
  }
  if (m.previousEscapeRate > 0 && m.escapeRate >= 2 * m.previousEscapeRate) {
    reasons.push("defect escape rate has doubled");
  }
  // There is deliberately no "widen" result. A number can ask for a closer
  // look; only a person, at the retrospective, can propose a wider boundary.
  if (reasons.length > 0) {
    return { agent: m.agent, signal: "attention", reasons };
  }
  return { agent: m.agent, signal: "steady", reasons };
}
