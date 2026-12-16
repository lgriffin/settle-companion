// tools/test-value.ts
export interface TestRecord {
  file: string; // one test file, such as "services/matching/fees.test.ts"
  realCatches: number; // red runs that ended in a fix to the code under test
  uniqueKills: number; // seeded mutants that no other test file kills
  falseFailures: number; // red runs with no defect behind them
  minutesPerRun: number;
}

export type Standing = "keep" | "repair" | "on_notice" | "delete";

export function standing(record: TestRecord): Standing {
  const catches = record.realCatches + record.uniqueKills;
  const noisy = record.falseFailures > 0;
  if (catches > 0) {
    // It has shown it can catch a defect, so its false failures are worth fixing.
    if (noisy) return "repair";
    return "keep";
  }
  // Nothing caught. Noise with no catch behind it is not worth a repair.
  if (noisy) return "delete";
  return "on_notice";
}

// Minutes of every run spent on files that have never caught anything.
export function idleMinutes(records: TestRecord[]): number {
  let total = 0;
  for (const record of records) {
    const s = standing(record);
    if (s === "on_notice" || s === "delete") total += record.minutesPerRun;
  }
  return total;
}
