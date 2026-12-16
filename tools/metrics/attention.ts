// tools/metrics/attention.ts
export interface MonthlyMeasures {
  reworkRate: number; // share of merged changes reworked within 30 days
  defectEscapeRate: number; // production defects over all defects found
}

export interface AttentionItem {
  measure: "rework rate" | "defect escape rate";
  question: string;
}

const REWORK_ATTENTION = 0.2;

// Nothing here blocks a merge and nothing here is a goal to hit.
// Each item is a question a person must answer at the Monday review.
export function attentionItems(
  current: MonthlyMeasures,
  trailingAverage: MonthlyMeasures,
): AttentionItem[] {
  const items: AttentionItem[] = [];
  if (current.reworkRate > REWORK_ATTENTION) {
    items.push({
      measure: "rework rate",
      question: "Which handoff let these changes through?",
    });
  }
  const usual = trailingAverage.defectEscapeRate;
  if (usual > 0 && current.defectEscapeRate >= 2 * usual) {
    items.push({
      measure: "defect escape rate",
      question: "Which gate stopped catching what it used to catch?",
    });
  }
  return items;
}
