// governance/checks/load-policy.ts
// Reads the plain YAML policy files under governance/ and turns each entry
// into the TypeScript shape its check expects, with a key such as never_write
// becoming the field neverWrite (Chapter 3). The book describes this loader
// and does not show it; this is a minimal version.
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import type { AgentPolicy } from "./agent-boundary";
import type { Catalog } from "./design-gate";

// The governance/ directory, wherever the repository is checked out.
const GOVERNANCE_DIR = new URL("../", import.meta.url);

function readYaml(fileName: string): any {
  return parse(readFileSync(new URL(fileName, GOVERNANCE_DIR), "utf8"));
}

// governance/agents.yaml (Listing 3.1) -> the policy Listing 3.2 checks.
export function loadAgentPolicy(agentName: string): AgentPolicy {
  const file = readYaml("agents.yaml");
  const entry = file.agents.find((agent: any) => agent.name === agentName);
  if (entry === undefined) throw new Error(`agents.yaml has no entry for ${agentName}`);
  return {
    name: entry.name,
    constraintOwner: entry.constraint_owner,
    mayWrite: entry.may_write,
    neverWrite: entry.never_write,
    maxFiles: entry.max_files_per_pull_request,
  };
}

// governance/design-constraints.yaml (Listing 5.2) -> the catalog Listing 5.3 checks.
export function loadCatalog(): Catalog {
  const file = readYaml("design-constraints.yaml");
  return {
    hard: {
      maxDeployableServices: file.hard.max_deployable_services,
      approvedInfrastructure: file.hard.approved_infrastructure,
    },
    soft: {
      unfamiliarPatterns: file.soft.unfamiliar_patterns,
      preferSynchronousHandoffs: file.soft.prefer_synchronous_handoffs,
    },
  };
}

export interface TierPolicy {
  tier3Paths: string[];
  tier3LinesChangedAtLeast: number;
  defaultTier: string;
}

// governance/review-tiers.yaml (Listing 7.2).
export function loadTierPolicy(): TierPolicy {
  const file = readYaml("review-tiers.yaml");
  return {
    tier3Paths: file.tier_3.paths,
    tier3LinesChangedAtLeast: file.tier_3.lines_changed_at_least,
    defaultTier: file.default,
  };
}

export interface FlowLimits {
  maxOpenAgentPrs: number;
  mainMinSuccessRate: number;
  mainWindowHours: number;
}

// The flow section of governance/scope.yaml (Listing 9.4).
export function loadFlowLimits(): FlowLimits {
  const file = readYaml("scope.yaml");
  return {
    maxOpenAgentPrs: file.flow.max_open_agent_prs,
    mainMinSuccessRate: file.flow.main_min_success_rate,
    mainWindowHours: file.flow.main_window_hours,
  };
}
