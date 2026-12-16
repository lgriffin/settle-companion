// Tests for Listing 4.3. Rates are fractions worked out by hand from the records.
import { describe, expect, it } from "vitest";
import { discoveryReport } from "./discovery-report";
import type { StoryRecord } from "./discovery-report";

const records: StoryRecord[] = [
  { id: "S-01", source: "agent", outcome: "shipped_used" },
  { id: "S-02", source: "agent", outcome: "shipped_used" },
  { id: "S-03", source: "agent", outcome: "shipped_unused" },
  { id: "S-04", source: "agent", outcome: "discarded" },
  { id: "S-05", source: "agent", outcome: "open" },
  { id: "S-06", source: "human", outcome: "shipped_used" },
];

describe("discoveryReport", () => {
  it("counts only closed stories from the source asked about", () => {
    // Agent stories: four closed (S-05 is still open, S-06 is a person's).
    // Three of the four shipped: 0.75. Two of the four are used: 0.5.
    expect(discoveryReport(records, "agent")).toEqual({ closed: 4, survivalRate: 0.75, signalToNoise: 0.5 });
  });

  it("reports zeros, not a division by zero, when nothing has closed", () => {
    expect(discoveryReport(records, "agent-refined")).toEqual({ closed: 0, survivalRate: 0, signalToNoise: 0 });
  });
});
