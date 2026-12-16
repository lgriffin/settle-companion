// governance/checks/handoff-gate.ts
// Runs before the coding agent may pick up a story the requirements agent drafted.

export type Lane = "refinement" | "fast";

export interface DraftStory {
  id: string;
  lane: Lane;
  touchesMoney: boolean;        // proposed by the requirements agent
  assumptions: string[];        // everything the agent filled in by itself
  criteriaConfirmedBy?: string; // a person's name, never an agent's
  requirementIds: string[];     // the requirements the tests must cite
}

export interface HandoffDecision {
  allowed: boolean;
  reason: string;
}

export function mayStartCoding(story: DraftStory): HandoffDecision {
  if (!story.touchesMoney) {
    return { allowed: true, reason: "not a money story; sampled weekly" };
  }
  if (story.lane === "fast") {
    return { allowed: false, reason: "money stories go through refinement" };
  }
  if (story.criteriaConfirmedBy === undefined) {
    return { allowed: false, reason: "waiting for Elena to confirm the criteria" };
  }
  if (story.requirementIds.length === 0) {
    return { allowed: false, reason: "no requirement id for the tests to cite" };
  }
  return { allowed: true, reason: "confirmed by " + story.criteriaConfirmedBy };
}
