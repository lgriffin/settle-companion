// governance/checks/load-policy.ts
// Reads the plain YAML policy files under governance/ and turns each entry
// into the TypeScript shape its check expects, with a key such as never_write
// becoming the field neverWrite (Chapter 3). The book describes this loader
// and does not show it; this is a minimal version.
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import type { AgentPolicy } from "./agent-boundary";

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
