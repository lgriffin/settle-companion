// Tests for Listing 4.2. The validation method is the usable one Chapter 4
// quotes; the empty one is the kind of story the first hundred were.
import { describe, expect, it } from "vitest";
import { isReady, validateStory } from "./validate-story";
import type { Story } from "./validate-story";

const refundStory: Story = {
  id: "S-07",
  userRole: "bookkeeper",
  capability: "see a refund against its original sale",
  businessValue: "payouts that do not add up are the reason customers leave",
  validationMethod:
    "Replay the pilot report with gross sales of 4,120.00, fees of 119.48, and one refund of 85.00. " +
    "The payout of 3,915.52 is matched to its invoices, and the refund is shown against its original sale.",
  constraintRefs: ["C-05"],
  source: "agent-refined",
};

describe("validateStory", () => {
  it("passes a story with every field filled in", () => {
    expect(validateStory(refundStory)).toEqual({ status: "pass", missing: [] });
  });

  it("blocks a story and lists every field that is empty", () => {
    const hollow: Story = { ...refundStory, validationMethod: "  ", constraintRefs: [] };
    expect(validateStory(hollow)).toEqual({ status: "blocked", missing: ["validationMethod", "constraintRefs"] });
  });
});

describe("isReady", () => {
  it("is false for a well-formed story nobody has confirmed", () => {
    expect(isReady(refundStory)).toBe(false);
  });

  it("is false when a person is named but the evidence is not", () => {
    expect(isReady({ ...refundStory, confirmedBy: "elena" })).toBe(false);
  });

  it("is true once a named person has confirmed it against named evidence", () => {
    expect(isReady({ ...refundStory, confirmedBy: "elena", confirmedAgainst: "interview note 14" })).toBe(true);
  });

  it("is false for a confirmed story that is not well formed", () => {
    const hollow: Story = { ...refundStory, capability: "", confirmedBy: "elena", confirmedAgainst: "interview note 14" };
    expect(isReady(hollow)).toBe(false);
  });
});
