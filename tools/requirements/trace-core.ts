// tools/requirements/trace-core.ts
// The parts of the traceability check that only work on text, so they can be
// unit tested without a file system. trace.ts supplies the files.

export interface Requirement {
  id: string; // such as "REQ-ING-003"
  pattern: string; // the EARS pattern the file names
  text: string; // the requirement sentence
  source: string;
  owner: string;
  file: string;
}

export interface TraceRow {
  id: string;
  pattern: string;
  unitTestRefs: number; // lines in unit test files that cite the id
  scenarios: number; // scenarios tagged with the id
}

export interface TraceReport {
  rows: TraceRow[];
  problems: string[]; // an empty list means the check passes
}

const ID = /REQ-[A-Z]+-\d{3}/g;

// How each EARS pattern must begin. The check is deliberately simple: it
// catches a requirement filed under the wrong pattern, not bad prose.
const EARS_SHAPES: Record<string, RegExp> = {
  "Ubiquitous": /^The .+ shall /,
  "Event-driven": /^When .+, the .+ shall /,
  "State-driven": /^While .+, the .+ shall /,
  "Unwanted behavior": /^If .+, then the .+ shall /,
  "Optional feature": /^Where .+, the .+ shall /,
};

// Reads the "### REQ-..." entries of one requirements file.
export function parseRequirements(markdown: string, file: string): Requirement[] {
  const requirements: Requirement[] = [];
  let current: Requirement | undefined = undefined;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = /^### (REQ-[A-Z]+-\d{3})\s*$/.exec(line);
    if (heading !== null) {
      current = { id: heading[1], pattern: "", text: "", source: "", owner: "", file };
      requirements.push(current);
      continue;
    }
    if (current === undefined) continue;
    const field = /^- (Pattern|Requirement|Source|Owner): (.+)$/.exec(line);
    if (field === null) continue;
    if (field[1] === "Pattern") current.pattern = field[2].trim();
    if (field[1] === "Requirement") current.text = field[2].trim();
    if (field[1] === "Source") current.source = field[2].trim();
    if (field[1] === "Owner") current.owner = field[2].trim();
  }
  return requirements;
}

// What is wrong with the requirements themselves, before any test is looked at.
export function requirementProblems(requirements: Requirement[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const requirement of requirements) {
    const where = `${requirement.id} (${requirement.file})`;
    if (seen.has(requirement.id)) problems.push(`${where}: the id is used twice`);
    seen.add(requirement.id);
    if (requirement.text === "") problems.push(`${where}: no requirement text`);
    if (requirement.source === "") problems.push(`${where}: no source`);
    if (requirement.owner === "") problems.push(`${where}: no owner`);
    const shape = EARS_SHAPES[requirement.pattern];
    if (shape === undefined) {
      problems.push(`${where}: "${requirement.pattern}" is not an EARS pattern`);
    } else if (!shape.test(requirement.text)) {
      problems.push(`${where}: the text does not have the shape of the ${requirement.pattern} pattern`);
    }
  }
  return problems;
}

// Counts the lines of a unit test file that cite each requirement id.
export function countUnitTestRefs(testSource: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const line of testSource.split(/\r?\n/)) {
    for (const id of new Set(line.match(ID) ?? [])) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}

// Counts the scenarios of a feature file tagged with each requirement id.
// Tags above "Feature:" apply to every scenario in the file.
export function countScenarioTags(feature: string): Map<string, number> {
  const counts = new Map<string, number>();
  let featureTags: string[] = [];
  let pendingTags: string[] = [];
  for (const raw of feature.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("@")) {
      const tags = line.split(/\s+/).map((tag) => tag.slice(1));
      pendingTags = pendingTags.concat(tags);
    } else if (line.startsWith("Feature:")) {
      featureTags = pendingTags;
      pendingTags = [];
    } else if (line.startsWith("Scenario:") || line.startsWith("Scenario Outline:")) {
      for (const tag of new Set([...featureTags, ...pendingTags])) {
        if (/^REQ-[A-Z]+-\d{3}$/.test(tag)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
      pendingTags = [];
    }
  }
  return counts;
}

// Joins the three sides. A requirement nothing verifies is a problem, and so
// is a test or scenario that cites a requirement nobody wrote.
export function buildReport(
  requirements: Requirement[],
  unitTestRefs: Map<string, number>,
  scenarioTags: Map<string, number>,
): TraceReport {
  const problems = requirementProblems(requirements);
  const rows: TraceRow[] = [];
  const known = new Set<string>();
  for (const requirement of requirements) {
    known.add(requirement.id);
    const row: TraceRow = {
      id: requirement.id,
      pattern: requirement.pattern,
      unitTestRefs: unitTestRefs.get(requirement.id) ?? 0,
      scenarios: scenarioTags.get(requirement.id) ?? 0,
    };
    rows.push(row);
    if (row.unitTestRefs === 0 && row.scenarios === 0) {
      problems.push(`${requirement.id}: no unit test and no scenario refers to it`);
    }
  }
  for (const id of unitTestRefs.keys()) {
    if (!known.has(id)) problems.push(`${id}: cited by a unit test, but no such requirement exists`);
  }
  for (const id of scenarioTags.keys()) {
    if (!known.has(id)) problems.push(`${id}: tagged on a scenario, but no such requirement exists`);
  }
  return { rows, problems };
}
