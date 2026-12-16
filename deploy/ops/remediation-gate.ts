// deploy/ops/remediation-gate.ts
import { DeploymentMarker } from "./deployment-markers";

export interface ProposedAction {
  action: "restart_pod" | "scale_out";
  attemptsSoFar: number;               // actions already taken in this incident
  migrationRunning: boolean;
  recentDeployment?: DeploymentMarker; // set if the service changed in the last 24 hours
  sameSymptomLast30Days: number;       // earlier incidents with this symptom
}

export interface Decision { act: boolean; reason: string }

const MAX_ATTEMPTS = { restart_pod: 2, scale_out: 1 };

export function decide(proposed: ProposedAction): Decision {
  if (proposed.migrationRunning) {
    return { act: false, reason: "a migration is running" };
  }
  if (proposed.recentDeployment) {
    const version = proposed.recentDeployment.version;
    return { act: false, reason: `${version} was deployed in the last 24 hours` };
  }
  if (proposed.sameSymptomLast30Days >= 2) {
    return { act: false, reason: "third time this symptom in 30 days" };
  }
  if (proposed.attemptsSoFar >= MAX_ATTEMPTS[proposed.action]) {
    return { act: false, reason: "attempt limit reached" };
  }
  return { act: true, reason: "preconditions hold" };
}
