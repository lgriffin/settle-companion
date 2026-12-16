// Tests for Listing 13.3. The thresholds are the book's attention thresholds:
// rework above 20 percent, defect escape rate doubling.
import { describe, expect, it } from "vitest";
import { attentionItems } from "./attention";

const average = { reworkRate: 0.15, defectEscapeRate: 0.1 };

describe("attentionItems", () => {
  it("raises nothing while both measures are inside their thresholds", () => {
    // July 2027: rework rate 16 percent.
    expect(attentionItems({ reworkRate: 0.16, defectEscapeRate: 0.12 }, average)).toEqual([]);
  });

  it("asks a question when the rework rate is above 20 percent", () => {
    expect(attentionItems({ reworkRate: 0.21, defectEscapeRate: 0.1 }, average)).toEqual([
      { measure: "rework rate", question: "Which handoff let these changes through?" },
    ]);
  });

  it("does not ask at exactly 20 percent", () => {
    expect(attentionItems({ reworkRate: 0.2, defectEscapeRate: 0.1 }, average)).toEqual([]);
  });

  it("asks a question when the defect escape rate has doubled", () => {
    expect(attentionItems({ reworkRate: 0.1, defectEscapeRate: 0.2 }, average)).toEqual([
      { measure: "defect escape rate", question: "Which gate stopped catching what it used to catch?" },
    ]);
  });

  it("does not ask when the three-month average is zero, because twice zero is zero", () => {
    const cleanQuarter = { reworkRate: 0.15, defectEscapeRate: 0 };
    expect(attentionItems({ reworkRate: 0.1, defectEscapeRate: 0 }, cleanQuarter)).toEqual([]);
    expect(attentionItems({ reworkRate: 0.1, defectEscapeRate: 0.05 }, cleanQuarter)).toEqual([]);
  });
});
