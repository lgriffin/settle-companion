// Tests for Listing 8.5: the standing a test file earns from its record.
import { describe, expect, it } from "vitest";
import { idleMinutes, standing } from "./test-value";
import type { TestRecord } from "./test-value";

function record(overrides: Partial<TestRecord>): TestRecord {
  return { file: "example.test.ts", realCatches: 0, uniqueKills: 0, falseFailures: 0, minutesPerRun: 1, ...overrides };
}

describe("standing", () => {
  it("keeps a file that has caught a defect and never failed falsely", () => {
    expect(standing(record({ realCatches: 1 }))).toBe("keep");
  });

  it("keeps a file whose only catches are mutants no other file kills", () => {
    expect(standing(record({ uniqueKills: 3 }))).toBe("keep");
  });

  it("repairs a file that catches defects and also fails falsely", () => {
    expect(standing(record({ realCatches: 2, falseFailures: 1 }))).toBe("repair");
  });

  it("deletes a file that has only ever produced noise", () => {
    expect(standing(record({ falseFailures: 4 }))).toBe("delete");
  });

  it("puts a quiet file that has caught nothing on notice", () => {
    expect(standing(record({}))).toBe("on_notice");
  });
});

describe("idleMinutes", () => {
  it("adds up the minutes of files that have never caught anything", () => {
    const records = [
      record({ realCatches: 1, minutesPerRun: 4 }), // keep: not idle
      record({ falseFailures: 2, minutesPerRun: 1.5 }), // delete: idle
      record({ minutesPerRun: 2.5 }), // on notice: idle
    ];
    // 1.5 + 2.5
    expect(idleMinutes(records)).toBe(4);
  });
});
