// Tests for the traceability check itself: the pass case and each way it fails.
// The ids below are made up on purpose (REQ-DEMO-...), which is why trace.ts
// leaves this file out when it counts references.
import { describe, expect, it } from "vitest";
import { buildReport, countScenarioTags, countUnitTestRefs, parseRequirements } from "./trace-core";

const requirementsFile = [
  "# Requirements: demo",
  "",
  "### REQ-DEMO-001",
  "- Pattern: Ubiquitous",
  "- Requirement: The demo service shall keep every record.",
  "- Source: Chapter 0.",
  "- Owner: Elena",
  "",
  "### REQ-DEMO-002",
  "- Pattern: Unwanted behavior",
  "- Requirement: If a record is malformed, then the demo service shall refuse it.",
  "- Source: Chapter 0.",
  "- Owner: Elena",
].join("\n");

const requirements = parseRequirements(requirementsFile, "requirements/demo.md");

describe("parseRequirements", () => {
  it("reads the id, pattern, text, source and owner of each entry", () => {
    expect(requirements).toEqual([
      {
        id: "REQ-DEMO-001",
        pattern: "Ubiquitous",
        text: "The demo service shall keep every record.",
        source: "Chapter 0.",
        owner: "Elena",
        file: "requirements/demo.md",
      },
      {
        id: "REQ-DEMO-002",
        pattern: "Unwanted behavior",
        text: "If a record is malformed, then the demo service shall refuse it.",
        source: "Chapter 0.",
        owner: "Elena",
        file: "requirements/demo.md",
      },
    ]);
  });
});

describe("counting references", () => {
  it("counts the lines of a unit test file that cite an id", () => {
    const source = [
      'it("keeps every record (REQ-DEMO-001)", () => {});',
      "// REQ-DEMO-001 again, in a comment",
      'it("refuses a malformed record (REQ-DEMO-002)", () => {});',
    ].join("\n");
    expect(countUnitTestRefs(source)).toEqual(
      new Map([
        ["REQ-DEMO-001", 2],
        ["REQ-DEMO-002", 1],
      ]),
    );
  });

  it("counts the scenarios tagged with an id, and ignores other tags", () => {
    const feature = [
      "Feature: demo",
      "",
      "  @REQ-DEMO-001 @slow",
      "  Scenario: one",
      "    Given something",
      "",
      "  @REQ-DEMO-001",
      "  @REQ-DEMO-002",
      "  Scenario: two",
      "    Given something",
      "",
      "  Scenario: three, with no tag",
      "    Given something",
    ].join("\n");
    expect(countScenarioTags(feature)).toEqual(
      new Map([
        ["REQ-DEMO-001", 2],
        ["REQ-DEMO-002", 1],
      ]),
    );
  });
});

describe("buildReport", () => {
  it("passes when every requirement has a unit test or a scenario", () => {
    const report = buildReport(requirements, new Map([["REQ-DEMO-001", 3]]), new Map([["REQ-DEMO-002", 1]]));
    expect(report.problems).toEqual([]);
    expect(report.rows).toEqual([
      { id: "REQ-DEMO-001", pattern: "Ubiquitous", unitTestRefs: 3, scenarios: 0 },
      { id: "REQ-DEMO-002", pattern: "Unwanted behavior", unitTestRefs: 0, scenarios: 1 },
    ]);
  });

  it("fails when a requirement has no unit test and no scenario", () => {
    const report = buildReport(requirements, new Map([["REQ-DEMO-001", 1]]), new Map());
    expect(report.problems).toEqual(["REQ-DEMO-002: no unit test and no scenario refers to it"]);
  });

  it("fails when a unit test cites a requirement that does not exist", () => {
    const refs = new Map([
      ["REQ-DEMO-001", 1],
      ["REQ-DEMO-002", 1],
      ["REQ-DEMO-009", 1],
    ]);
    const report = buildReport(requirements, refs, new Map());
    expect(report.problems).toEqual(["REQ-DEMO-009: cited by a unit test, but no such requirement exists"]);
  });

  it("fails when a scenario is tagged with a requirement that does not exist", () => {
    const refs = new Map([
      ["REQ-DEMO-001", 1],
      ["REQ-DEMO-002", 1],
    ]);
    const report = buildReport(requirements, refs, new Map([["REQ-DEMO-404", 1]]));
    expect(report.problems).toEqual(["REQ-DEMO-404: tagged on a scenario, but no such requirement exists"]);
  });

  it("fails a requirement filed under the wrong EARS pattern, or with a field missing", () => {
    const wrong = parseRequirements(
      [
        "### REQ-DEMO-003",
        "- Pattern: Event-driven",
        "- Requirement: The demo service shall keep every record.",
        "- Owner: Elena",
      ].join("\n"),
      "requirements/demo.md",
    );
    const report = buildReport(wrong, new Map([["REQ-DEMO-003", 1]]), new Map());
    expect(report.problems).toEqual([
      "REQ-DEMO-003 (requirements/demo.md): no source",
      "REQ-DEMO-003 (requirements/demo.md): the text does not have the shape of the Event-driven pattern",
    ]);
  });
});
