// Tests for Listing 12.4. The package names are the ones in the listing's own comment.
import { describe, expect, it } from "vitest";
import { checkNewDependencies } from "./dependency-justification";

const PEOPLE = ["elena", "james", "sarah", "marcus", "priya"];
const reason = "parses the second provider's timestamps";
const justified = [{ name: "date-utils", reason, approvedBy: "sarah" }];

describe("checkNewDependencies", () => {
  it("passes when nothing new was added", () => {
    expect(checkNewDependencies(["yaml"], ["yaml"], [], PEOPLE)).toEqual({ passed: true, unjustified: [] });
  });

  it("passes a new dependency that a person has justified", () => {
    const result = checkNewDependencies(["yaml"], ["yaml", "date-utils"], justified, PEOPLE);
    expect(result).toEqual({ passed: true, unjustified: [] });
  });

  it("fails a new dependency with no justification", () => {
    const result = checkNewDependencies(["yaml"], ["yaml", "left-pad-ish"], justified, PEOPLE);
    expect(result).toEqual({ passed: false, unjustified: ["left-pad-ish"] });
  });

  it("does not let an entry for one package wave through a package with a similar name", () => {
    const result = checkNewDependencies(["yaml"], ["yaml", "date-utils-extra"], justified, PEOPLE);
    expect(result).toEqual({ passed: false, unjustified: ["date-utils-extra"] });
  });

  it("fails a justification whose reason is blank", () => {
    const blank = [{ name: "date-utils", reason: "   ", approvedBy: "sarah" }];
    const result = checkNewDependencies([], ["date-utils"], blank, PEOPLE);
    expect(result).toEqual({ passed: false, unjustified: ["date-utils"] });
  });

  it("fails a justification approved by an agent", () => {
    const byAgent = [{ name: "date-utils", reason, approvedBy: "settle-coding-agent" }];
    const result = checkNewDependencies([], ["date-utils"], byAgent, PEOPLE);
    expect(result).toEqual({ passed: false, unjustified: ["date-utils"] });
  });

  it("fails a justification with nobody named as approver", () => {
    const byNobody = [{ name: "date-utils", reason, approvedBy: "" }];
    const result = checkNewDependencies([], ["date-utils"], byNobody, PEOPLE);
    expect(result).toEqual({ passed: false, unjustified: ["date-utils"] });
  });

  it("passes when an incomplete entry sits beside a complete one for the same package", () => {
    const both = [{ name: "date-utils", reason, approvedBy: "dependency-update-agent" }, ...justified];
    const result = checkNewDependencies([], ["date-utils"], both, PEOPLE);
    expect(result).toEqual({ passed: true, unjustified: [] });
  });
});
