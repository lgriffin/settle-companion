// tools/requirements/validate-story.ts
export type Source = "human" | "agent" | "agent-refined";

export interface Story {
  id: string;
  userRole: string;
  capability: string;
  businessValue: string;
  validationMethod: string; // how a person will confirm the story works
  constraintRefs: string[]; // ids from governance/constraints.md, such as "C-05"
  source: Source;
  confirmedBy?: string; // absent until a named person confirms the need
  confirmedAgainst?: string; // the evidence, such as "interview note 14"
}

export interface Verdict {
  status: "pass" | "blocked";
  missing: string[];
}
// Proves a story is complete enough to discuss, not that it is right.
export function validateStory(story: Story): Verdict {
  const missing: string[] = [];
  if (story.userRole.trim() === "") missing.push("userRole");
  if (story.capability.trim() === "") missing.push("capability");
  if (story.businessValue.trim() === "") missing.push("businessValue");
  if (story.validationMethod.trim() === "") missing.push("validationMethod");
  if (story.constraintRefs.length === 0) missing.push("constraintRefs");
  return { status: missing.length > 0 ? "blocked" : "pass", missing };
}

// The check can demand a confirmation. Only a person can supply one.
export function isReady(story: Story): boolean {
  if (validateStory(story).status !== "pass") return false;
  return story.confirmedBy !== undefined && story.confirmedAgainst !== undefined;
}
