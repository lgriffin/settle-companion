// tools/flow/wip-limit.ts
export interface PullRequest {
  number: number;
  author: "human" | "settle-coding-agent" | "dependency-update-agent";
  state: "open" | "merged" | "closed";
}

export interface StartDecision {
  mayStart: boolean;
  reason: string;
}

// maxOpenAgentPrs is read from governance/scope.yaml, which no agent can write.
export function mayStartAgentTask(
  pullRequests: PullRequest[],
  maxOpenAgentPrs: number,
): StartDecision {
  // Count what downstream has not finished, not what the agent has started.
  const openAgentPrs = pullRequests.filter(
    (pr) => pr.author === "settle-coding-agent" && pr.state === "open",
  );

  if (openAgentPrs.length >= maxOpenAgentPrs) {
    // The task stays in the Ready column. Waiting there costs nothing;
    // waiting as a stale pull request costs a rebase and another run.
    return {
      mayStart: false,
      reason: `${openAgentPrs.length} agent pull requests open, limit ${maxOpenAgentPrs}`,
    };
  }
  return { mayStart: true, reason: "below the limit" };
}
