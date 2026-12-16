// Tests for Listing 9.1, with the limit read from governance/scope.yaml (Listing 9.4).
import { describe, expect, it } from "vitest";
import { loadFlowLimits } from "../../governance/checks/load-policy";
import { mayStartAgentTask } from "./wip-limit";
import type { PullRequest } from "./wip-limit";

const limit = loadFlowLimits().maxOpenAgentPrs;

function agentPr(number: number, state: PullRequest["state"]): PullRequest {
  return { number, author: "settle-coding-agent", state };
}

describe("mayStartAgentTask", () => {
  it("reads a limit of four open agent pull requests from governance/scope.yaml", () => {
    expect(limit).toBe(4);
  });

  it("lets a task start while fewer than four agent pull requests are open", () => {
    const open = [agentPr(401, "open"), agentPr(402, "open"), agentPr(403, "open")];
    expect(mayStartAgentTask(open, limit)).toEqual({ mayStart: true, reason: "below the limit" });
  });

  it("keeps the task in Ready when four agent pull requests are already open", () => {
    const open = [agentPr(401, "open"), agentPr(402, "open"), agentPr(403, "open"), agentPr(404, "open")];
    expect(mayStartAgentTask(open, limit)).toEqual({
      mayStart: false,
      reason: "4 agent pull requests open, limit 4",
    });
  });

  it("counts only open pull requests from the coding agent", () => {
    const mixed: PullRequest[] = [
      agentPr(401, "open"),
      agentPr(402, "merged"),
      agentPr(403, "closed"),
      { number: 431, author: "human", state: "open" },
      { number: 432, author: "dependency-update-agent", state: "open" },
      agentPr(404, "open"),
      agentPr(405, "open"),
    ];
    // Three open coding agent pull requests: below the limit of four.
    expect(mayStartAgentTask(mixed, limit).mayStart).toBe(true);
  });
});
